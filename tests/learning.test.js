import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { validate } from '../src/engine.js'
import { catalog } from '../src/learn/catalog.js'
import { check, linear, num, parseExpression, pretty, phrase, explain } from '../src/learn/answers.js'
import { equations as rail } from '../src/learn/equations.js'
import { modelBody } from '../src/learn/lesson.js'
import {
  begin,
  currentTask,
  dueSkills,
  earned,
  endAttempt,
  inspect,
  mark,
  needsWork,
  skipAttempt,
  track,
  validateLearning,
} from '../src/learn/state.js'

test('equivalent expressions, currency and fractions are accepted without executing source text', () => {
  const field = linear('Price', 'x', 4, 3)
  for (const s of ['3 + 4x', 'y= 4*x + 3', '4(x + 3/4)', '(8X+6)÷2', '7+4(x-1)', '3 − (−4) × x'])
    assert.equal(check(field, s).ok, true, s)
  assert.match(check(field, '4 + 3x').message, /traded places/)
  for (const invalid of [
    'x=4x+3',
    'x*x',
    'x/x',
    'x^2',
    '1/0',
    'Infinity',
    'Math.PI',
    '{}',
    'alert(1)',
    '1 2',
    '1e6',
    '0/0',
    '2+'.repeat(300) + '3',
  ])
    assert.equal(check(field, invalid).invalid, true, invalid)
  assert.deepEqual(parseExpression('2^(-2) + 0.75'), [0, 1])
  assert.ok(check(num('Money', 1105, '$'), ' $1,105.00 ').ok)
  assert.ok(check(num('Rate', 0.25), '25%').ok)
  assert.ok(check(num('Rides', 3, 'rides'), '3 rides').ok)
  assert.ok(check(num('Count', 5.5), '11/2').ok)
  assert.ok(check(phrase('Pick one', 'Blue', 'the blue pass'), 'THE BLUE PASS.').ok)
  assert.equal(check(explain('Reason', 'Sample answer'), 'A short explanation.').ok, null)
})

test('Probability accepts equivalent exact values and common keyboard fractions', () => {
  const field = catalog.find((c) => c.id === 'festival').skills.share.make(0).fields[0]
  assert.equal(pretty(field), '3/8')
  for (const entry of ['3/8', '3 / 8', '6/16', '0.375', '37.5%', '3⁄8', '3∕8', '３／８', '⅜', '³⁄₈'])
    assert.equal(check(field, entry).ok, true, entry)
  for (const entry of ['3/0', '3//8', '3 8', '1½', '2²'])
    assert.equal(check(field, entry).invalid, true, entry)
  assert.match(check(field, '3/5').message, /denominator/)
})

for (const c of catalog) {
  test(c.title + ' has complete lessons, valid worked examples and consistent model inputs', () => {
    const ids = new Set()
    const lessons = c.lessons.flatMap((l) => {
      assert.ok(l.lead && l.instruction && l.insight)
      assert.ok(!ids.has(l.id))
      ids.add(l.id)
      const [a, b] = l.range || [undefined, undefined]
      for (const v of [undefined, a, b]) {
        const illustration = modelBody(l, { model: { v } })
        assert.ok(illustration.length > 50)
        assert.doesNotMatch(illustration, /NaN|undefined|Infinity/)
      }
      return l.skills
    })
    assert.deepEqual(lessons.sort(), Object.keys(c.skills).sort())
    for (const [key, s] of Object.entries(c.skills)) {
      assert.ok(s.title)
      for (let i = 0; i < 100; i++) {
        const q = s.make(i)
        assert.ok(q.body && q.hint && q.steps.length >= 2 && q.fields.length >= 1, key)
        assert.doesNotMatch(JSON.stringify(q), /NaN|undefined|Infinity/)
        for (const f of q.fields) {
          const answer = pretty(f)
          assert.ok(f.label && answer)
          assert.notEqual(check(f, answer).ok, false, `${key}: ${i}, ${answer}`)
          if (f.type === 'number') assert.equal(check(f, String(f.target + 37)).ok, false)
        }
      }
    }
  })

  test(c.title + ' can be completed, saved, restored and replayed without duplicate reviews', () => {
    const db = starter(),
      now = Date.UTC(2026, 1, 1, 12)
    let total = 0
    for (let i = 0; i < c.lessons.length; i++) {
      const r = begin(db, c, i)
      const t = track(db, c)
      validateLearning(db, catalog)
      assert.equal(r.stage, 'model')
      r.stage = 'question'
      for (const key of c.lessons[i].skills) {
        const q = currentTask(t, c)
        assert.equal(q.key, key)
        assert.equal(q.seed, 0)
        assert.equal(mark(t, c, q.fields.map(pretty)), undefined)
        assert.equal(inspect(t, c).correct, true)
        validateLearning(db, catalog)
        endAttempt(db, c, true, now)
        total++
      }
      assert.equal(r.stage, 'report')
      assert.equal(earned(t, c), i + 1)
      assert.equal(db.logs.length, total)
      assert.equal(
        r.outcomes.every((o) => o.rating === 3 && o.counted),
        true,
      )
      validateLearning(validate(JSON.parse(JSON.stringify(db))), catalog)
    }
    const t = track(db, c),
      key = Object.keys(c.skills)[0],
      next = structuredClone(t.skills[key].s)
    assert.deepEqual(needsWork(t), [])
    assert.equal(dueSkills(t, now).length, 0)
    assert.ok(dueSkills(t, next.due).includes(key))
    begin(db, c, -1, 'practice', [key])
    assert.equal(currentTask(t, c).seed, 1)
    mark(t, c, [], true)
    skipAttempt(db, c, now + 500)
    assert.deepEqual(next, t.skills[key].s)
    assert.deepEqual(needsWork(t), [key])
    assert.equal(db.logs.length, total)
    begin(db, c, -1, 'review', [key])
    mark(t, c, currentTask(t, c).fields.map(pretty))
    endAttempt(db, c, true, next.due)
    assert.equal(db.logs.length, total + 1)
    assert.equal(t.skills[key].s.reps, next.reps + 1)
    assert.equal(t.skills[key].seen, 3)
  })
}

test('price tables and discrete boundaries agree with independently enumerated costs', () => {
  for (let i = 0; i < 240; i++) {
    const read = rail.skills.read.make(i)
    const [, b, m] = read.body.match(/(\d+) \+ (\d+)x/).map(Number)
    assert.notEqual(b, m)
    assert.equal(m, read.fields[0].target)
    const table = rail.skills.table.make(i)
    const [p, x, q, y] = table.body.match(/\d+/g).map(Number)
    const [rate, fee, formula] = table.fields
    assert.equal(rate.target * x + fee.target, p)
    assert.equal(rate.target * y + fee.target, q)
    assert.equal(formula.m, rate.target)
    assert.equal(formula.b, fee.target)
    for (const skill of ['equal', 'point', 'fraction', 'switch', 'transfer']) {
      const { body, fields } = rail.skills[skill].make(i)
      const [a, m, b, n] = body.match(/\d+/g).map(Number)
      const costA = (x) => a + m * x,
        costB = (x) => b + n * x
      const last = fields.at(-1).target
      if (skill === 'point' || skill === 'equal' || skill === 'fraction') {
        const x = fields[0].target
        assert.equal(costA(x), costB(x))
        if (skill === 'point') assert.equal(last, costA(x))
      }
      if (['fraction', 'transfer', 'switch'].includes(skill)) {
        assert.equal(
          last,
          Array.from({ length: 30 }, (_, i) => i).find((x) => costB(x) < costA(x)),
        )
        assert.ok(costB(last - 1) >= costA(last - 1))
      }
    }
  }
})

test('a hint, a miss with retries and a reveal produce three distinct first-attempt ratings', () => {
  const db = starter()
  const run = begin(db, rail, 0),
    t = track(db, rail)
  run.stage = 'question'
  assert.equal(mark(t, rail, ['']).i, 0)
  assert.equal(mark(t, rail, ['abc']).i, 0)
  run.hint = true
  mark(t, rail, ['$3'])
  endAttempt(db, rail)
  const q = currentTask(t, rail)
  for (let j = 0; j < 3; j++) {
    mark(t, rail, ['0'])
    assert.equal(inspect(t, rail).correct, false)
    endAttempt(db, rail)
    assert.deepEqual(currentTask(t, rail), q)
    assert.equal(run.first, 1)
    assert.equal(db.logs.length, 1)
  }
  mark(t, rail, q.fields.map(pretty))
  endAttempt(db, rail)
  mark(t, rail, [], true)
  skipAttempt(db, rail)
  assert.deepEqual(
    db.logs.map((l) => l.rating),
    [2, 1, 1],
  )
  assert.equal(t.skills.change.s.reps, 1)
  assert.equal(run.stage, 'report')
})

test('rejecting a self-check preserves the initial miss and the very same task', () => {
  const db = starter()
  const run = begin(db, rail, 1),
    t = track(db, rail)
  run.stage = 'question'
  const q = currentTask(t, rail)
  mark(t, rail, q.fields.map(pretty))
  assert.equal(inspect(t, rail).self, true)
  endAttempt(db, rail, false)
  assert.equal(run.stage, 'question')
  assert.equal(db.logs.length, 0)
  mark(t, rail, q.fields.map(pretty))
  endAttempt(db, rail, true)
  assert.equal(db.logs[0].rating, 1)
})

test('damaged backups are rejected before a lesson can break the app', () => {
  const db = starter()
  validateLearning(db, catalog)
  const r = begin(db, rail, 2)
  r.model.v = 2
  validateLearning(db, catalog)
  for (const patch of [
    { model: { v: 6 } },
    { stage: 'other' },
    { pos: 4 },
    { answers: 42 },
    { draft: [null] },
    { scratch: 22 },
    { items: ['toString'] },
    { lesson: 'receipt' },
    { stage: 'feedback' },
  ]) {
    const copy = structuredClone(db)
    Object.assign(track(copy, rail).run, patch)
    assert.throws(() => validateLearning(copy, catalog), /Incompatible course/)
  }
})
