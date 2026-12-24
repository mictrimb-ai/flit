import test from 'node:test'
import assert from 'node:assert/strict'
import { allCourses as catalog } from '../src/learn/catalog.js'
import { network, mapContent } from '../src/learn/mind.js'
import { links } from '../src/learn/concepts.js'

test('course maps reveal only rated skills and contextually related edges', () => {
  for (const c of catalog) {
    const t = { skills: {} }
    const keys = c.lessons.flatMap((l) => l.skills)
    for (const [a, b, reason] of c.links ?? links[c.id]) {
      assert.ok(c.skills[a] && c.skills[b] && reason)
    }
    assert.equal(network(c, t).nodes.length, 0)
    for (const [i, key] of keys.entries()) {
      t.skills[key] = { last: 1 + (i % 3), seen: 1, independent: Number(i % 3 === 2) }
      const g = network(c, t)
      assert.equal(g.nodes.length, i + 1)
      assert.ok(g.nodes.every((n) => n.label && n.meaning && n.record === t.skills[n.key]))
      assert.ok(g.edges.every(({ a, b, reason }) => t.skills[a] && t.skills[b] && reason && a !== b))
      assert.equal(new Set(g.edges.map(({ a, b }) => [a, b].sort().join('|'))).size, g.edges.length)
      assert.doesNotMatch(mapContent(c, t, key), /undefined|NaN|Infinity/)
    }
    const graph = network(c, t)
    const connected = new Set([keys[0]])
    for (const _ of keys)
      for (const { a, b } of graph.edges)
        if (connected.has(a) || connected.has(b)) {
          connected.add(a)
          connected.add(b)
        }
    assert.equal(connected.size, keys.length)
  }
})
