import test from 'node:test'
import assert from 'node:assert/strict'
import { sample } from './quick-fixture.js'
import { starter } from '../src/starter.js'
import { schedule, validate } from '../src/engine.js'
import { catalog } from '../src/learn/catalog.js'
import { trips } from '../src/learn/trip-problems.js'
import { begin, track, validateLearning, skipAttempt, mark } from '../src/learn/state.js'
import { suggest, sessionPlan, readPlan } from '../src/learn/quick.js'

const now = +new Date(2026, 7, 21, 12)
const tomorrow = now + 86400000
const validatePlan = (db) => validateLearning(validate(JSON.parse(JSON.stringify(db))), catalog)

test('a short plan starts with transfer, protects unfinished rounds, and spaces linked cards', () => {
  assert.equal(suggest(starter(), now), null)
  const db = sample(now)
  const before = structuredClone(db)
  const plan = suggest(db, now)
  assert.deepEqual(db, before)
  const [trip, skill, ...cards] = plan.items
  assert.deepEqual([trip.kind, trip.key, skill.kind, skill.key], ['trip', 'dome', 'skill', 'fixed'])
  assert.equal(cards[0].key, db.cards[0].id)
  assert.equal(cards.length, 3)
  const picked = cards.map((row) => db.cards.find((c) => c.id === row.key))
  assert.equal(picked.filter((c) => c.group).length, 1)
  assert.equal(new Set(picked.map((c) => c.group || c.id)).size, 3)
  assert.equal(sessionPlan(db, now).saved, false)
  const other = begin(db, catalog[0], 1)
  other.scratch = 'hold this'
  const r = begin(db, trips[0], -1, 'trip', [trip.key])
  assert.deepEqual(suggest(db, now).items, cards)
  assert.deepEqual(
    readPlan(db, plan, now)
      .rows.slice(0, 2)
      .map((x) => x.status),
    ['busy', 'busy'],
  )
  r.quick = plan.at
  db.quick = plan
  assert.equal(sessionPlan(db, tomorrow).next.status, 'resume')
  assert.equal(other.scratch, 'hold this')
  validatePlan(db)
  mark(track(db, trips[0]), trips[0], [], true)
  skipAttempt(db, trips[0], now)
  assert.equal(sessionPlan(db, now).done, 1)
  assert.equal(suggest(db, tomorrow - 1).items[0].kind, 'card')
  assert.equal(suggest(db, tomorrow).items[0].kind, 'trip')
})

test('an undo, an outside review and deleted cards update the plan without a second ledger', () => {
  const db = sample(now)
  const card = db.cards[0]
  db.quick = { at: now, items: [suggest(db, now).items[2]] }
  const saved = card.s
  card.s = schedule(card, now)[0]
  assert.equal(sessionPlan(db, now + 60001).done, 1)
  assert.equal(sessionPlan(db, now + 60001).next, undefined)
  assert.equal(sessionPlan(db, tomorrow).saved, false)
  card.s = saved
  assert.equal(sessionPlan(db, tomorrow).saved, true)
  assert.equal(sessionPlan(db, tomorrow).next.key, card.id)
  db.cards.shift()
  assert.equal(sessionPlan(db, now).unavailable, 1)
  assert.equal(sessionPlan(db, now).done, 0)
  validatePlan(db)
})

test('incompatible or reordered quick sessions cannot enter through a restore', () => {
  const db = sample(now)
  const q = suggest(db, now)
  const [a, b, c] = q.items
  validatePlan(db)
  validatePlan({ ...db, quick: q })
  for (const items of [
    [],
    [a, a],
    [c, b],
    [b, b],
    [c, c],
    [{ ...a, key: 'constructor' }],
    [{ ...c, base: -1 }],
    [{ ...b, owner: 'wrong' }],
    [{ ...b, kind: 'other' }],
    [1, 2, 3, 4].map((n) => ({ ...c, key: 'k' + n })),
  ]) {
    assert.throws(() => validatePlan({ ...db, quick: { ...q, items } }), /quick session/)
  }
})
