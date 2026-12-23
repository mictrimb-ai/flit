import test from 'node:test'
import assert from 'node:assert/strict'
import { probabilityCourse as course } from '../src/learn/probability.js'
import { setsOfTen } from '../src/learn/sets.js'
import { runExperiment, trace } from '../src/learn/festival-models.js'
import { begin, validateLearning } from '../src/learn/state.js'
import { check } from '../src/learn/answers.js'

function example(key, seed) {
  const { body, fields } = course.skills[key].make(seed)
  return { fields, numbers: body.match(/\d+/g).map(Number) }
}
function verify(field, wins, total) {
  assert.equal(field.target, wins / total)
  assert.equal(check(field, wins + '/' + total).ok, true)
  const [a, b = 1] = field.answer.split('/').map(Number)
  assert.equal(a * total, b * wins)
}
test('ticket rules count every distinct qualifying ticket once', () => {
  for (let seed = 0; seed < 100; seed++) {
    for (const rule of ['intersection', 'union']) {
      const {
        fields,
        numbers: [, n, k],
      } = example(rule, seed)
      let winners = 0
      for (let ticket = 1; ticket <= n; ticket++) {
        const even = ticket % 2 === 0,
          multiple = ticket % k === 0
        if (rule === 'union' ? even || multiple : even && multiple) winners++
      }
      verify(fields[0], winners, n)
    }
  }
})
test('token paths agree with ordered draws of individual tokens', () => {
  for (let seed = 0; seed < 100; seed++) {
    for (const rule of ['twice', 'different', 'remaining']) {
      const {
        fields,
        numbers: [stars, moons],
      } = example(rule, seed)
      const bag = Array.from('S'.repeat(stars) + 'M'.repeat(moons))
      const all = bag.flatMap((x, i) => bag.map((y, j) => ({ x, y, same: i === j })))
      const kept = all.filter((pair) => !pair.same)
      const both = ({ x, y }) => x === 'S' && y === 'S'
      if (rule === 'twice') {
        verify(fields[0], all.filter(both).length, all.length)
        verify(fields[1], kept.filter(both).length, kept.length)
      } else if (rule === 'different') {
        verify(fields[0], kept.filter(({ x, y }) => x !== y).length, kept.length)
      } else {
        const given = kept.filter(({ x }) => x === 'S')
        verify(fields[0], given.filter(both).length, given.length)
      }
    }
  }
})
test('the final booth decision has a unique winner, an exact gap and a feasible design', () => {
  for (let seed = 0; seed < 100; seed++) {
    const {
      fields,
      numbers: [a, b, c, d],
    } = example('choose', seed)
    const gap = a / b - c / d
    assert.notEqual(gap, 0)
    assert.equal(fields[0].answer, gap > 0 ? 'A' : 'B')
    assert.ok(Math.abs(Math.abs(gap) - fields[1].target) < 1e-12)
    const {
      fields: chance,
      numbers: [w, n],
    } = example('onePlus', seed)
    let winning = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i < w || j < w) winning++
    verify(chance[0], winning, n * n)
    const {
      fields: design,
      numbers: [x, y, sectors, people],
    } = example('design', seed)
    assert.equal(design[0].target * y, x * sectors)
    assert.equal(design[1].target * y, x * people)
  }
})
test('experiment boundaries, prefix counts and trace coordinates are reproducible', () => {
  assert.equal(
    runExperiment('spinner', () => 0),
    '0',
  )
  assert.equal(
    runExperiment('spinner', () => 0.999999),
    '9',
  )
  assert.equal(
    runExperiment('trials', () => 0.3),
    '0'.repeat(1000),
  )
  assert.equal(
    runExperiment('trials', () => 0.299999),
    '1'.repeat(1000),
  )
  let i = 0
  const sequence = runExperiment('trials', () => (i++ % 10) / 10)
  assert.equal(sequence, '1110000000'.repeat(100))
  for (const n of [10, 50, 200, 1000]) {
    const { points, wins } = trace(sequence, n)
    assert.equal(wins, (3 * n) / 10)
    assert.equal(points.split(' ').length, n)
    assert.ok(points.startsWith('61.00,18.00 '))
    assert.ok(points.endsWith('467.00,126.50'))
  }
})
test('restored experiments require the right kind and length of data for each lesson', () => {
  const db = {}
  const valid = '01'.repeat(500)
  for (const [idx, value, bad] of [
    [0, '9', ['10', 3, 'x', valid]],
    [1, undefined, ['0', valid]],
    [4, valid, [valid.slice(1), valid + '0', 'X'.repeat(1000), null]],
  ]) {
    const r = begin(db, course, idx)
    if (value !== undefined) r.model.results = value
    validateLearning(db, [course])
    for (const input of bad) {
      r.model.results = input
      assert.throws(() => validateLearning(db, [course]), /Incompatible course progress/)
    }
  }
})
test('each group of ten appears exactly once, including the first group and both extremes', () => {
  for (let n = 0; n <= 10; n++) {
    const sequence = ('1'.repeat(n) + '0'.repeat(10 - n)).repeat(100)
    const { counts, sets } = setsOfTen(sequence)
    assert.equal(sets[0].gold, n)
    assert.equal(counts[n], 100)
    assert.equal(
      counts.reduce((a, b) => a + b),
      100,
    )
    assert.equal(sets.map((s) => s.sample).join(''), sequence)
  }
  const input = Array.from({ length: 1000 }, (_, i) => (i % 7 === 1 || i % 5 === 2 ? '1' : '0')).join('')
  const { counts } = setsOfTen(input)
  assert.equal(
    counts.reduce((sum, n, i) => sum + n * i, 0),
    trace(input, 1000).wins,
  )
  assert.throws(() => setsOfTen('1'.repeat(900)))
})

test('a restored prediction is optional and bounded to ten tokens in the right experiment', () => {
  const db = {}
  const r = begin(db, course, 4)
  for (const guess of [0, 3, 10]) {
    r.model.guess = guess
    validateLearning(db, [course])
  }
  for (const guess of [-1, 11, 3.5, '4', false, null]) {
    r.model.guess = guess
    assert.throws(() => validateLearning(db, [course]))
  }
  begin(db, course, 0).model.guess = 1
  assert.throws(() => validateLearning(db, [course]))
})
