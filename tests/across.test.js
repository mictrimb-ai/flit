import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { stories } from '../src/across/stories.js'
import { across, numbers, draft } from '../src/across/links.js'
import { check, pretty } from '../src/learn/answers.js'
import { catalog, allCourses } from '../src/learn/catalog.js'
import { family } from '../src/learn/advancement.js'
import { begin, track, validateLearning } from '../src/learn/state.js'
import { complete, answer } from './levels-fixture.js'

// Work from the quantities printed in each question. Do not use the
// template's private inputs, stored answer or feedback in the calculation.
const solve = {
  picnic: ([red, water, fee, per]) => fee + per * (red + water),
  parcel: ([red, yellow]) => red / (red + yellow),
  paint: ([sections, percent, bill, price]) => bill - ((price * percent) / 100) * sections,
  courier: ([low, left, high, right, size]) =>
    (low + ((size - left) * (high - low)) / (right - left)) / size,
  orchard: ([reject, boxed]) => ((100 - reject) * boxed) / 10000,
  booth: ([rent, entry, award]) => rent / (entry - award / 4),
  licence: ([price, pct, fee]) => {
    let n = 0
    while (n * price * pct <= 100 * fee) n++
    return n
  },
  lantern: ([a, x, b, y]) => (a * x) / (a * x + b * y),
  finale: ([seats, tickets, budget]) => (4 * budget) / Math.min(seats, tickets),
}
test('both endpoints must be attempted, and no practice data is manufactured', () => {
  const db = complete(starter(), catalog[0], 2, 1)
  const market = catalog[1]
  assert.equal(across(db).length, 0)
  begin(db, market, 0)
  assert.equal(across(db).length, 0)
  answer(db, market, false)
  const before = structuredClone(db)
  const [pair] = across(db)
  assert.equal(pair.story.id, 'picnic')
  assert.equal(pair.a.record.last, 1)
  assert.equal(pair.b.record.last, 1)
  const q = pair.story.make(numbers(pair))
  const copy = draft(db, pair, q)
  assert.equal(copy.q, q.body)
  assert.equal(copy.a, pretty(q.field))
  assert.equal(copy.deck, track(db, catalog[0]).deckId)
  assert.deepEqual(db, before)
  db.cards.push(copy)
  assert.equal(draft(db, pair, q), null)
})
test('every pair of subjects connects once per level, with six distinct solvable problems', () => {
  const db = starter()
  for (const c of allCourses) complete(db, c)
  validateLearning(db, allCourses)
  const pairs = across(db)
  assert.equal(pairs.length, 9)
  assert.deepEqual(stories.map((s) => s.id).sort(), Object.keys(solve).sort())
  const routes = new Set()
  for (const { story, a, b } of pairs) {
    assert.equal(a.owner.level, b.owner.level)
    assert.notEqual(family(a.owner), family(b.owner))
    routes.add([a.owner.level, ...[family(a.owner), family(b.owner)].sort()].join('/'))
    const questions = new Set()
    for (let z = 0; z < 6; z++) {
      const { field, body, steps } = story.make(z)
      const ns = Array.from(body.matchAll(/\d+(?:\.\d+)?/g), (m) => Number(m[0]))
      const expected = solve[story.id](ns)
      assert.ok(Math.abs(expected - field.target) < 1e-8, body)
      assert.ok(check(field, pretty(field)).ok, body)
      assert.equal(check(field, String(expected + 1)).ok, false)
      for (const [trap, message] of field.traps)
        assert.equal(check(field, String(trap)).message, message, body)
      assert.equal(steps.length, 2)
      assert.doesNotMatch([body, ...steps].join(' '), /undefined|NaN|Infinity/)
      questions.add(body)
    }
    assert.equal(questions.size, 6)
  }
  assert.equal(routes.size, 9)
})
