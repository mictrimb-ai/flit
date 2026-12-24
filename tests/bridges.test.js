import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, levelsFor } from '../src/learn/catalog.js'
import { courseNetwork, bandLayout } from '../src/learn/course-network.js'
import { bridges } from '../src/learn/bridges.js'
import { starter } from '../src/starter.js'
import { complete, answer } from './levels-fixture.js'
import { begin } from '../src/learn/state.js'

test('every level builds on related skills, revealed only after both ends have been tried', () => {
  for (const base of catalog) {
    const [c, m, h] = levelsFor(base)
    const db = complete(starter(), c)
    begin(db, m, 0)
    const previous = courseNetwork(db, m)
    assert.equal(previous.nodes.length, 18)
    assert.equal(previous.edges.filter((e) => e.bridge).length, 0)
    answer(db, m)
    const first = courseNetwork(db, m)
    assert.equal(first.nodes.length, 19)
    assert.ok(first.edges.some((e) => e.bridge && e.b === m.id + '/' + m.lessons[0].skills[0]))
    complete(db, m)
    complete(db, h)
    const graph = courseNetwork(db, c)
    const ids = new Set(graph.nodes.map((n) => n.key))
    assert.equal(ids.size, 42)
    assert.equal(graph.bands.length, 3)
    assert.equal(graph.edges.filter((e) => e.bridge).length, bridges[m.id].length + bridges[h.id].length)
    for (const level of [m, h]) {
      for (const l of level.lessons)
        assert.ok(
          l.skills.some((k) => graph.edges.some((e) => e.bridge && e.b === level.id + '/' + k)),
          l.title,
        )
    }
    const edges = new Set()
    for (const e of graph.edges) {
      assert.ok(ids.has(e.a) && ids.has(e.b) && e.reason)
      edges.add([e.a, e.b].sort().join('|'))
    }
    assert.equal(edges.size, graph.edges.length)
    for (const cols of [3, 6]) {
      const { points, titles } = bandLayout(graph, cols)
      assert.equal(titles.length, 3)
      assert.equal(new Set([...points.values()].map((p) => p.join(':'))).size, 42)
      for (const [x, y] of points.values()) assert.ok(x > 0 && x < 100 && y > 0 && y < 100)
    }
  }
})
