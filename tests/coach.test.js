import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { catalog, allCourses } from '../src/learn/catalog.js'
import { begin, validateLearning, track } from '../src/learn/state.js'
import { guidePlan } from '../src/learn/coach.js'
import { check, pretty } from '../src/learn/answers.js'
import { complete, answer } from './levels-fixture.js'

test('all skills have two ungraded rehearsals distinct from the next solo prompt', () => {
  let n = 0
  for (const c of allCourses)
    for (const [key, s] of Object.entries(c.skills)) {
      n++
      for (const seen of [1, 2, 3, 4, 5, 6, 9, 17, 38, 66, 200, 100000]) {
        const { worked, partial, field, first } = guidePlan(c, key, seen)
        const next = s.make(seen)
        const id = c.id + '/' + key + ' @' + seen
        assert.equal(new Set([worked.body, partial.body, next.body]).size, 3, id)
        assert.ok(first && worked.steps.length && partial.steps.length, id)
        assert.ok(check(field, pretty(field)).ok, id)
        const solo = next.checkpoint ?? next.fields.findLast((f) => f.type !== 'explain')
        assert.notEqual(pretty(field), pretty(solo), id)
      }
    }
  assert.equal(n, 126)
})
test('intermediate questions test a changing quantity when the final label is predictable', () => {
  const c = catalog[0]
  for (let i = 1; i <= 30; i++) {
    const task = (k) => guidePlan(c, k, i).partial
    const a = task('parallel'),
      b = task('coincide'),
      d = task('report')
    const numbers = (body) => body.match(/\d+/g).map(Number)
    const [x, , y] = numbers(a.body)
    assert.equal(a.checkpoint.target, y - x)
    const [m, q] = numbers(b.body)
    assert.equal(b.checkpoint.target, m * (2 + q))
    const [p, r, s, u] = numbers(d.body)
    assert.equal(d.checkpoint.target, (s - p) / (r - u))
  }
})
test('the solo attempt persists honestly, affects the map and never counts as a delayed review', () => {
  const c = catalog[0],
    now = Date.now(),
    db = complete(starter(), c, Infinity, 1, now - 2 * 86400000)
  const t = track(db, c),
    v = t.skills.fixed
  const before = structuredClone({ logs: db.logs, s: v.s })
  const r = begin(db, c, -1, 'practice', ['fixed'])
  r.afterGuide = true
  validateLearning(db, allCourses)
  const wrong = structuredClone(db)
  track(wrong, c).run.kind = 'review'
  assert.throws(() => validateLearning(wrong, allCourses))
  answer(db, c, true)
  assert.equal(v.afterGuide, true)
  assert.equal(v.repeated, false)
  assert.equal(v.last, 3)
  assert.equal(v.independent, 2)
  assert.deepEqual({ logs: db.logs, s: v.s }, before)
  validateLearning(db, allCourses)
  v.repeated = true
  assert.throws(() => validateLearning(db, allCourses))
  v.repeated = false
  const later = begin(db, c, -1, 'practice', ['fixed'])
  later.started = now + 2 * 86400000
  answer(db, c, true, later.started + 1000)
  assert.equal(v.repeated, true)
  assert.equal(v.afterGuide, undefined)
  validateLearning(db, allCourses)
})
