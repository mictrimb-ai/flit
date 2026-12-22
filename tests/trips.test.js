import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { validate } from '../src/engine.js'
import { pretty, check } from '../src/learn/answers.js'
import { catalog } from '../src/learn/catalog.js'
import { decisions, trips, route } from '../src/learn/trip-problems.js'
import {
  begin,
  endAttempt,
  mark,
  currentTask,
  progress,
  skipAttempt,
  track,
  validateLearning,
} from '../src/learn/state.js'

// Compute from the numbers actually presented, including constraints such as
// whole cartons and arrival at the end of a minute.
const range = (n) => Array.from({ length: n }, (_, i) => i)
const answers = {
  dome: ([a, b]) => [a - (2 * (b - a)) / 3],
  filter: ([a, b]) => [a / (a + b)],
  target: ([a, b, c]) => [a / (a + b + c)],
  camera: ([n, f, k]) => [range(n + 1).find((v) => v * k + f === n)],
  seats: ([a, p]) => [range(201).find((x) => (x + a) * p === a * 100)],
  skies: ([p, n, w]) => [(p * n) / 100, w / n],
  tide: ([a, r]) => [`${a}-${r}t`],
  chart: ([a, b, c]) => [(b * c) / a],
  signals: ([n, a, b, both]) => {
    const red = range(a),
      flash = range(b).map((i) => i + a - both)
    return [new Set([...red, ...flash]).size / n]
  },
  boats: ([d, a, b]) => [range(100).find((t) => t * a + d === t * b)],
  crates: ([n, size]) => {
    const count = range(n).find((k) => k * size >= n)
    return [count, count * size - n]
  },
  spares: ([old, fresh]) => {
    const set = range(old + fresh)
    const pairs = set.flatMap((i) => set.filter((j) => j < i).map((j) => [i, j]))
    return [pairs.filter(([a, b]) => a >= old && b >= old).length / pairs.length, null]
  },
  queue: ([lead, a, b]) => [range(100).find((i) => lead + i * a < i * b)],
  rental: ([a, p, q]) => [(a * (100 - p) * (100 + q)) / 10000],
  song: ([n, m]) => [1 / (n * m)],
  printing: ([a, b, c, d, n]) => {
    const one = b + ((n - 5) * (b - a)) / 3,
      two = c + n * d
    assert.notEqual(one, two)
    return [one < two ? 'A' : 'B', Math.abs(one - two)]
  },
  drinks: ([n, cup, size]) => {
    let k = 0
    while (k * size < n * cup) k++
    return [k, k * size - n * cup]
  },
  encore: ([n]) => {
    const all = range(n).flatMap((i) => range(n).map((j) => i === 0 || j === 0))
    return [all.filter(Boolean).length / all.length]
  },
}
test('each field trip decision has a distinct source lesson and independently checked variants', () => {
  const remaining = new Set(catalog.flatMap((c) => c.lessons.map((l) => c.id + '/' + l.id)))
  for (const [key, s] of Object.entries(decisions)) {
    assert.ok(remaining.delete(s.course + '/' + s.lesson))
    assert.ok(trips.some((c) => c.skills[key] === s))
    for (let z = 0; z < 120; z++) {
      const q = s.make(z)
      assert.notEqual(q.body, s.make(z + 1).body)
      assert.ok(q.steps.length >= 2 && q.hint && q.why)
      assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|Infinity/)
      const values = answers[key](q.body.match(/\d+/g).map(Number))
      assert.equal(values.length, q.fields.length)
      for (const [i, f] of q.fields.entries()) {
        const answer = values[i]
        if (answer === null) assert.equal(f.type, 'explain')
        else {
          assert.equal(check(f, String(answer)).ok, true, key + ' ' + z + ' ' + answer + ' ' + q.body)
          assert.equal(check(f, pretty(f)).ok, true)
        }
      }
    }
  }
  assert.equal(remaining.size, 0)
})
function unlock(db) {
  for (const c of catalog)
    for (const l of c.lessons) progress(db, c).done[l.id] = { at: 1, independent: 1, total: 3 }
}
test('the first encounter is retained, mixed rounds preserve unfinished lessons and never move FSRS', () => {
  const db = starter()
  unlock(db)
  const r = begin(db, catalog[0], 1)
  r.scratch = 'My own working'
  const before = structuredClone(db)
  for (const c of trips) {
    const first = route(db, c)
    const run = begin(db, c, -1, 'trip', first.items)
    const t = track(db, c)
    assert.equal(new Set(first.items.map((k) => c.skills[k].course)).size, 3)
    assert.equal(run.items.length, 3)
    for (const k of run.items) {
      mark(t, c, [], true)
      skipAttempt(db, c)
      assert.equal(t.skills[k].s, null)
    }
    const second = route(db, c)
    assert.equal(second.seen, 3)
    assert.equal(second.first, 0)
    assert.ok(second.items.every((k) => !first.items.includes(k)))
    const next = begin(db, c, -1, 'trip', second.items)
    for (const k of next.items) {
      mark(t, c, currentTask(t, c).fields.map(pretty))
      endAttempt(db, c, true)
      assert.equal(t.skills[k].last, 3)
    }
    const retry = route(db, c)
    assert.equal(retry.seen, 6)
    assert.equal(retry.first, 3)
    assert.deepEqual(retry.items, first.items)
    begin(db, c, -1, 'trip', retry.items)
    for (const k of retry.items) {
      assert.equal(currentTask(t, c).seed, 1)
      mark(t, c, currentTask(t, c).fields.map(pretty))
      endAttempt(db, c, true)
      assert.equal(t.skills[k].debut, 1)
    }
    const final = route(db, c)
    assert.equal(final.first, 3)
    assert.equal(final.independent, 6)
    validateLearning(validate(JSON.parse(JSON.stringify(db))), catalog)
  }
  delete db.learning.trips
  assert.deepEqual(db, before)
})
test('locked decisions and inconsistent restored trips are rejected', () => {
  const db = starter(),
    c = trips[0]
  assert.deepEqual(route(db, c).items, [])
  assert.throws(() => begin(db, c, -1, 'trip', ['dome']))
  unlock(db)
  assert.throws(() => begin(db, c, -1, 'trip', ['dome', 'dome']))
  assert.throws(() => begin(db, c, -1, 'trip', ['tide']))
  assert.throws(() => begin(db, c, -1, 'lesson', []))
  const r = begin(db, c, -1, 'trip', route(db, c).items)
  const t = track(db, c)
  mark(t, c, [], true)
  skipAttempt(db, c)
  r.draft = ['20']
  validateLearning(db, catalog)
  for (const alter of [
    (l) => (l.trips = null),
    (l) => delete l.tracks.rail.done.receipt,
    (l) => (l.trips.dome.run.items[1] = 'tide'),
    (l) => (l.trips.dome.run.kind = 'review'),
    (l) => (l.trips.dome.skills.dome.debut = '3'),
    (l) => l.trips.dome.run.items.push('camera'),
    (l) => (l.trips.dome.run.model.v = 1),
  ]) {
    const next = structuredClone(db)
    alter(next.learning)
    assert.throws(() => validateLearning(next, catalog), /Incompatible/)
  }
})
