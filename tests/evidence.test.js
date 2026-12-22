import { test } from 'node:test'
import assert from 'node:assert/strict'
import { evidence, weeklyResults } from '../src/learn/evidence.js'
import {
  begin,
  track,
  mark,
  endAttempt,
  currentTask,
  skipAttempt,
  validateLearning,
  skillId,
} from '../src/learn/state.js'
import { catalog } from '../src/learn/catalog.js'
import { pretty } from '../src/learn/answers.js'
import { starter } from '../src/starter.js'
import { player } from '../src/learn/lesson.js'

const day = 86400000
const [c] = catalog
const start = Date.UTC(2026, 0, 5, 12)
function attempt(db, at, kind, result, opened = at) {
  const r = begin(db, c, kind === 'lesson' ? 0 : -1, kind, ['fixed'])
  r.started = opened
  r.stage = 'question'
  const t = track(db, c)
  if (result === 'defer') {
    mark(t, c, [], true)
    skipAttempt(db, c, at)
  } else {
    r.hint = result === 'hint'
    mark(t, c, currentTask(t, c).fields.map(pretty))
    endAttempt(db, c, true, at)
  }
  validateLearning(db, catalog)
  return t.skills.fixed
}
test('a new independent solution must start after a full day, not sit open overnight', () => {
  const db = starter()
  const s = attempt(db, start, 'lesson', 'independent')
  assert.equal(s.repeated, false)
  const due = s.s.due
  attempt(db, start + day, 'practice', 'independent', start + day - 1)
  assert.equal(s.repeated, false)
  attempt(db, start + 2 * day, 'practice', 'independent')
  assert.equal(s.repeated, true)
  assert.equal(s.s.due, due)
  assert.equal(db.logs.length, 1)
  attempt(db, start + 2 * day + 10, 'practice', 'independent')
  assert.equal(s.repeated, true)
  assert.equal(evidence(c, track(db, c)).repeated, 1)
  attempt(db, start + 3 * day, 'practice', 'hint')
  assert.equal(s.repeated, false)
  attempt(db, start + 4 * day, 'practice', 'independent')
  assert.equal(s.repeated, false)
  attempt(db, start + 5 * day, 'review', 'independent')
  assert.equal(s.repeated, true)
  attempt(db, start + 6 * day, 'practice', 'defer')
  assert.equal(s.repeated, false)
  assert.deepEqual(evidence(c, track(db, c)).revisit, ['fixed'])
})
test('legacy skills start conservatively and malformed evidence cannot enter on restore', () => {
  const db = starter()
  const s = attempt(db, start, 'lesson', 'independent')
  delete s.selfCheck
  delete s.repeated
  delete s.at
  validateLearning(db, catalog)
  assert.equal(evidence(c, track(db, c)).repeated, 0)
  attempt(db, start + day, 'practice', 'independent')
  assert.equal(s.repeated, false)
  for (const key of ['repeated', 'at', 'selfCheck']) {
    const copy = structuredClone(db)
    track(copy, c).skills.fixed[key] = 'invalid'
    assert.throws(() => validateLearning(copy, catalog), /Incompatible/)
  }
})
test('course visits are distinct from independent solutions across all lessons', () => {
  for (const course of catalog) {
    const db = starter()
    for (let i = 0; i < course.lessons.length; i++) {
      const r = begin(db, course, i)
      r.stage = 'question'
      for (const key of r.items) {
        const t = track(db, course)
        assert.equal(currentTask(t, course).key, key)
        mark(t, course, [], true)
        skipAttempt(db, course, start)
      }
    }
    const t = track(db, course)
    const summary = evidence(course, t)
    assert.equal(summary.seen, 18)
    assert.equal(summary.independent, 0)
    assert.equal(summary.revisit.length, 18)
    const html = player(course, t, db)
    assert.match(html, /All lessons explored/)
    assert.doesNotMatch(html, /Course complete/)
    assert.ok(html.includes('data-key="' + course.lessons[0].skills[0] + '"'))
    validateLearning(db, catalog)
  }
})
test('weekly results separate assisted math, misses and self-rated cards', () => {
  const skill = skillId(c, 'fixed')
  const rows = [
    [skill, 1],
    [skill, 2],
    [skill, 3],
    ['card', 1],
    ['card2', 2],
    ['card3', 4],
  ].map(([id, rating]) => ({ id, rating }))
  assert.deepEqual(weeklyResults(rows), {
    course: { total: 3, independent: 1, assisted: 1 },
    cards: { total: 3, recalled: 2 },
  })
})
