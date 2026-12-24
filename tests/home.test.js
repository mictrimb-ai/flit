import test from 'node:test'
import assert from 'node:assert/strict'
import { nextStep } from '../src/home/next.js'
import { challenges } from '../src/home/challenges.js'
import { starter } from '../src/starter.js'
import { validate, makeCard, schedule } from '../src/engine.js'
import { catalog, levelsFor } from '../src/learn/catalog.js'
import { begin, progress, track } from '../src/learn/state.js'
import { sessionPlan } from '../src/learn/quick.js'
import { trips, route } from '../src/learn/trip-problems.js'
import { complete } from './levels-fixture.js'

const [rail, market, fair] = catalog
const now = Date.now()
test('all three predictions have a crossover and accurately compare every setting', () => {
  assert.deepEqual(
    challenges.map((c) => c.id),
    catalog.map((c) => c.id),
  )
  const scores = [(n) => [4 * n, 6 + 2 * n], (n) => [2 / 4, 3 / (n + 3)], (n) => [n / 8, 2 / 4]]
  challenges.forEach((item, i) => {
    const answers = new Set()
    for (let n = 1; n <= item.max; n++) {
      const [a, b] = scores[i](n)
      const { answer, values, result } = item.model(n)
      answers.add(answer)
      assert.equal(answer, a === b ? 2 : a > b ? 0 : 1)
      assert.ok(result)
      if (i === 1) assert.equal(values[1].includes('≈'), 3000 % (n + 3) !== 0)
    }
    assert.equal(answers.size, 3)
  })
})
test('visiting Home, browsing a course and previewing a plan are read only for study', () => {
  const db = starter()
  assert.equal(nextStep(db).kind, 'new')
  progress(db, market)
  const before = structuredClone(db)
  assert.equal(nextStep(db).kind, 'new')
  assert.deepEqual(db, before)
  complete(db, rail, Infinity, 1, now)
  progress(db, market)
  const current = structuredClone(db)
  const lesson = nextStep(db, now)
  assert.equal(lesson.kind, 'lesson')
  assert.equal(lesson.index, 1)
  assert.equal(lesson.course, rail)
  assert.deepEqual(db, current)
})
test('Home finds the latest unfinished lesson, practice or trip despite a change of subject', () => {
  const db = complete(starter(), rail, Infinity, 1, now - 10)
  begin(db, market, 0).started = now - 9
  begin(db, rail, -1, 'practice', [rail.lessons[0].skills[0]]).started = now - 6
  progress(db, fair)
  assert.equal(nextStep(db, now).course, rail)
  const trip = trips.find((c) => route(db, c).items.length)
  begin(db, trip, -1, 'trip', route(db, trip).items).started = now - 3
  assert.equal(nextStep(db, now).course, trip)
  track(db, trip).run = null
  track(db, rail).run = null
  assert.equal(nextStep(db, now).course, market)
  db.quick = sessionPlan(db, now).plan
  assert.equal(nextStep(db, now).kind, 'quick')
  assert.equal(nextStep(db, now).plan.saved, true)
})
test('scheduled reviews take precedence over starting a new lesson, but leave drafts alone', () => {
  const db = complete(starter(), fair, Infinity, 1, now - 60 * 86400000)
  const step = nextStep(db, now)
  assert.equal(step.kind, 'quick')
  assert.ok(step.plan.remaining.some((row) => row.kind === 'skill'))
  begin(db, market, 1)
  assert.equal(nextStep(db, now).kind, 'resume')
})
test('earned levels, missing skills and active intermediate work have distinct actions', () => {
  const [c, m, h] = levelsFor(rail)
  const db = complete(starter(), c, 11, 6, now)
  assert.equal(nextStep(db, now).kind, 'practice')
  const ready = complete(starter(), c, Infinity, 6, now)
  assert.equal(nextStep(ready, now).kind, 'unlock')
  assert.equal(nextStep(ready, now).next, m)
  complete(ready, m, Infinity, 1, now + 1)
  assert.equal(nextStep(ready, now + 1).course, m)
  complete(ready, m, Infinity, 6, now + 5)
  assert.equal(nextStep(ready, now + 5).next, h)
})
test('card-only learners see a nonempty deck even when their current deck is empty', () => {
  const db = starter()
  db.decks = [
    { name: 'Empty', id: 'one', style: 'star' },
    { name: 'My own deck', id: 'two', style: 'leaf' },
  ]
  db.current = 'one'
  db.cards.push(makeCard('two', 'What is a half as a percent?', '50%'))
  validate(db)
  const step = nextStep(db, now)
  assert.equal(step.kind, 'deck')
  assert.equal(step.total, 1)
  assert.equal(step.deck.id, 'two')
  db.cards[0].s = schedule(db.cards[0], now)[2]
  assert.equal(nextStep(db, now).kind, 'caught-up')
  assert.equal(nextStep(db, db.cards[0].s.due).kind, 'quick')
})
