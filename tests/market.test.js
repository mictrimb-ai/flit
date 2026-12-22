import test from 'node:test'
import assert from 'node:assert/strict'
import { ratios } from '../src/learn/ratios.js'

const read = (key, i) => {
  const { body, fields } = ratios.skills[key].make(i)
  return {
    given: body.match(/\d+(?:\.\d+)?/g).map(Number),
    expected: fields.map((f) => f.target ?? f.answer),
  }
}
function same(a, b) {
  assert.ok(Math.abs(a - b) < 1e-7, `${a} differs from ${b}`)
}
test('recipe amounts conserve volume, preserve the ratio and fit the claimed share', () => {
  for (let i = 0; i < 200; i++) {
    const {
      given: [a, b, total],
      expected: [j, w],
    } = read('split', i)
    same(j + w, total)
    same(j * b, w * a)
    const {
      given: [m, n, count, per, size],
      expected: [juice, qty],
    } = read('order', i)
    same(juice * (m + n), count * per * m)
    assert.equal(qty, Math.ceil(juice / size))
    const {
      given: [x, y, percent, cup],
      expected: [replace],
    } = read('claim', i)
    same((100 * ((cup * x) / (x + y) + replace)) / cup, percent)
    assert.ok(replace > 0 && replace <= (cup * y) / (x + y))
    const {
      given: [part, pct],
      expected: [whole],
    } = read('undo', i)
    same((whole * pct) / 100, part)
  }
})
test('price and promotion keys match calculations in cents on whole orders', () => {
  for (let i = 0; i < 200; i++) {
    const {
      given: [a, priceA, b, priceB],
      expected: [seller, gap],
    } = read('compare', i)
    assert.equal(seller, priceA * b < priceB * a ? 'A' : 'B')
    same(gap * a * b, Math.abs(priceA * b - priceB * a))
    const {
      given: [need, pack, cost],
      expected: [count, total],
    } = read('packs', i)
    assert.ok((count - 1) * pack < need && count * pack >= need)
    same(total, count * cost)
    const {
      given: [discounted, pct],
      expected: [original],
    } = read('original', i)
    same(discounted, (original * (100 - pct)) / 100)
    const {
      given: [start, minus, plus],
      expected: [end],
    } = read('bounce', i)
    assert.equal(minus, plus)
    same(end, start * (1 - (minus / 100) ** 2))
    assert.ok(end < start)
    const {
      given: [usual, price, cut, after],
      expected: [winner, difference],
    } = read('pitch', i)
    assert.ok(Number.isInteger(after))
    const cents = price * (usual * 100 - after * (100 - cut))
    assert.notEqual(cents, 0)
    assert.equal(winner, cents > 0 ? 'Regular' : 'Sale')
    same(difference * 100, Math.abs(cents))
  }
})
