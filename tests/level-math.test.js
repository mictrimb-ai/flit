import test from 'node:test'
import assert from 'node:assert/strict'
import { allCourses } from '../src/learn/catalog.js'

// Recompute the keys using the actual quantities printed in the story.
// Linear answers are tested at two distinct inputs. The numeric inputs repeat
// every 70 seeds (5 × 7 × 2), including the alternating price tiers.
const checkers = {
  'rail-intermediate': {
    slope: ([x, a, y, b]) => (b - a) / (y - x),
    origin: ([a, b]) => a - (4 * (b - a)) / 6,
    fall:
      ([start, rate]) =>
      (x) =>
        start - rate * x,
    zero: ([use, hours, left]) => hours + left / use,
    units: ([speed, time]) => (speed * time) / 60,
    fractional: ([fee, rate, total]) => (total - fee) / rate,
    expand:
      ([n, extra]) =>
      (x) =>
        n * (x + extra),
    brackets: ([n, drink, total]) => total / n - drink,
    gap: ([slow, lead, fast]) => lead / (fast - slow),
    oppose: ([distance, a, b]) => (distance * a) / (a + b),
    cap: ([fee, each, budget]) => Math.floor((budget - fee) / each),
    floor: ([n, fixed, size]) => Math.ceil((n - fixed) / size),
  },
  'rail-hard': {
    baseline: ([n, a, b, total]) => [(total - a * n) / (b - a), (b * n - total) / (b - a)],
    substitute: ([n, a, b, total]) => [(x) => a * x + b * (n - x), (b * n - total) / (b - a)],
    cancel: ([a, b]) => [(b - a) / 3, (4 * a - b) / 6],
    scale: ([a, b]) => b - 2 * a,
    consistent: ([a, b]) => b - 3 * a,
    free: ([a, b, c, d]) => [a - 2 * c, b / 2 - 2 * d],
    piece: ([high, n, low, , end]) => [(x) => high * n + low * (x - n), high * n + low * (end - n)],
    invert: ([high, n, low, total]) => Math.min(n, total / high) + Math.max(0, total - high * n) / low,
    window: ([a, b, c, d]) => Math.max(0, Math.min(b, d) - Math.max(a, c) + 1),
    strict: ([fee, rate, cap, minimum]) => Math.ceil((cap - fee) / rate) - minimum,
    margin: ([cost, v, p]) => Math.floor(cost / (p - v)) + 1,
    capacity: ([n, staff, sale, cost, fixed]) => [n - staff, (n - staff) * (sale - cost) - fixed],
  },
  'market-intermediate': {
    unitcost: ([mass, price]) => (price * 1000) / mass,
    freight: ([a, delivery, b, n]) => n * b - (n * a + delivery),
    yield: ([mass, lost]) => mass - (mass * lost) / 100,
    gross: ([net, usable]) => (100 * net) / usable,
    reverse: ([net, cut]) => (100 * net) / (100 - cut),
    inclusive: ([bill, fee]) => (bill * fee) / (100 + fee),
    compound: ([p, a, b]) => p * (1 - a / 100) * (1 - b / 100),
    factor: ([rise, fall]) => 100 - (100 + rise) * (1 - fall / 100),
    points: ([a, b]) => b - a,
    relative: ([a, b]) => 100 * (b / a - 1),
    profit: ([n, price, cost, fee]) => n * price - (n * cost + fee),
    target: ([per, fee, goal]) => Math.ceil((goal + fee) / per),
  },
  'market-hard': {
    blend: ([x, a, y, b]) => (x * a + y * b) / (x + y),
    recipe: ([n, t, a, b]) => [(n * (t - a)) / (b - a), (n * (b - t)) / (b - a)],
    evaporate: ([mass, a, b]) => mass - (mass * a) / b,
    water: ([volume, a, b]) => volume * (a / b - 1),
    replace: ([n]) => n * (3 / 4) ** 2,
    retention: ([total, remaining]) => 100 * (1 - Math.sqrt(remaining / total)),
    pooled: ([n, b, m, c]) => (100 * (b + c)) / (n + m),
    missing: ([b, n, c, m]) => (100 * (b - c)) / (n - m),
    margin: ([cost, p]) => [100 * (p / cost - 1), 100 * (1 - cost / p)],
    pricing: ([cost, margin]) => (100 * cost) / (100 - margin),
    payout: ([cut, fee, net]) => net / (1 - fee / 100) / (1 - cut / 100),
    promo: ([price, cut, fee, cost, fixed]) =>
      Math.ceil(fixed / (price * (1 - cut / 100) * (1 - fee / 100) - cost)),
  },
  'festival-intermediate': {
    condition: ([stars, , gold]) => gold / stars,
    reverse: ([, gold, both]) => both / gold,
    path: ([a, b, k, n]) => (a * k) / (b * n),
    total: ([a, n]) => (1 + a / n) / 4,
    pairs: ([n]) => (n * (n - 1)) / 2,
    same: ([a, b]) => 1 - (2 * a * b) / ((a + b) * (a + b - 1)),
    none: ([a, n]) => (1 - a / n) ** 2,
    any: ([k, n]) => 1 - (1 - k / n) ** 3,
    depend: ([a, b]) => a / (a + b) - (a - 1) / (a + b - 1),
    joint: ([n, x, y]) => (x * y) / n,
    expected: ([a, p, q, b, r, s]) => (a * p) / q + (b * r) / s,
    net: ([prize, profit]) => prize / 5 + profit,
  },
  'festival-hard': {
    flags: ([, hits, misses]) => hits / (hits + misses),
    base: ([a, b, x, y]) => (b * y) / (a * x + b * y),
    bayes: ([a, n]) => a / 2 / (a / 2 + (n - a) / 3),
    infer: ([a, b, overall]) => (100 * (overall - b)) / (a - b),
    once: ([k, n]) => (3 * k * (n - k) ** 2) / n ** 3,
    twice: ([k, n]) => (6 * k * k * (n - k) ** 2) / n ** 4,
    restrict: ([a, b]) => (a * (a - 1)) / ((a + b) * (a + b - 1) - b * (b - 1)),
    ordered: ([a, b]) => [(a - 1) / (a + b - 1), ((a / (a + b)) * (a - 1)) / (a + b - 1)],
    wait: ([k, n]) => ((1 - k / n) ** 3 * k) / n,
    mean: ([cost, k, n]) => (cost * n) / k,
    cap: ([price, k, n, reserve]) => ((price - reserve) * 2 * n) / k,
    single: ([k, n, amount, people]) => [
      people * amount * (1 - (1 - k / n) ** 2),
      people * amount * (k / n) ** 2,
    ],
  },
}
for (const c of allCourses.filter((c) => c.base)) {
  test(c.id + ' solutions match the quantities in every distinct problem and demonstration', () => {
    const checks = checkers[c.id]
    assert.deepEqual(Object.keys(checks), Object.keys(c.skills))
    for (const [key, solve] of Object.entries(checks)) {
      const example = c.lessons.find((l) => l.skills[0] === key)?.example
      const tasks = Array.from({ length: 70 }, (_, i) => c.skills[key].make(i))
      if (example) tasks.push(example)
      for (const { body, fields } of tasks) {
        const numbers = body
          .replace(/(\d),(\d{3})/g, '$1$2')
          .match(/\d+(?:\.\d+)?/g)
          .map(Number)
        const answers = [solve(numbers)].flat()
        assert.equal(answers.length, fields.length, body)
        for (const [i, f] of fields.entries()) {
          const answer = answers[i]
          const equal = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, body + ' ' + a + ' vs ' + b)
          if (f.type === 'linear') {
            for (const x of [3, 21]) equal(f.m * x + f.b, answer(x))
          } else equal(f.target, answer)
        }
      }
    }
  })
}
