import { annotate } from './connections.js'
import { concepts, links } from './concepts.js'
import { levelsFor } from './catalog.js'
import { bridges } from './bridges.js'
import { e } from '../ui.js'

// Full keys identify both the level and the problem. For example, "margin"
// can occur in different subjects. Displaying a level never invents an attempt.
const address = (c, key) => c.id + '/' + key
export function courseNetwork(db, c) {
  const graph = { nodes: [], edges: [], bands: [] }
  const ids = new Set()
  for (const level of levelsFor(c)) {
    const t = db?.learning?.tracks?.[level.id]
    if (!t) continue
    const local = network(level, t)
    if (!local.nodes.length) continue
    const nodes = local.nodes.map((node) => ({
      ...node,
      owner: level,
      skill: node.key,
      key: address(level, node.key),
    }))
    graph.nodes.push(...nodes)
    graph.bands.push({ level, nodes })
    nodes.forEach((n) => ids.add(n.key))
    for (const { a, b, reason } of local.edges)
      graph.edges.push({ a: address(level, a), b: address(level, b), reason })
    for (const [before, after, reason] of bridges[level.id] ?? []) {
      const a = address(level.previous, before),
        b = address(level, after)
      if (ids.has(a) && ids.has(b)) graph.edges.push({ a, b, reason, bridge: true })
    }
  }
  return annotate(graph, db)
}
// Use a common SVG coordinate system for level bands and connections.
// A row of empty space is never reserved for a concept still to be learned.
export function bandLayout(graph, cols) {
  const points = new Map(),
    titles = []
  let rows = 0
  for (const band of graph.bands) {
    titles.push({ label: band.level.level, y: rows + 0.19 })
    rows += 0.38
    const lineCount = Math.ceil(band.nodes.length / cols)
    for (const [i, n] of band.nodes.entries()) {
      const row = Math.floor(i / cols)
      const nrow = Math.min(cols, band.nodes.length - row * cols)
      const column = row % 2 ? nrow - 1 - (i % cols) : i % cols
      const x = (column + 0.5 + (cols - nrow) / 2) / cols
      const y = rows + row + 0.5 + (column % 2 ? 0.035 : -0.035)
      points.set(n.key, [x * 100, y])
    }
    rows += lineCount
  }
  for (const p of points.values()) p[1] *= 100 / rows
  for (const label of titles) label.y *= 100 / rows
  return { points, rows, titles }
}
export function bandLabels(wide, slim) {
  return wide.titles
    .map(
      ({ label, y }, i) =>
        `<span class="band-label" style="--by:${y}%;--sy:${slim.titles[i].y}%">${e(label)}</span>`,
    )
    .join('')
}

export function network(c, t, db) {
  const names = c.concepts ?? concepts[c.id]
  const nodes = []
  const edges = []
  const join = (a, b, reason) => {
    if (t.skills[a] && t.skills[b]) edges.push({ a, b, reason })
  }
  let clusters = 0
  for (const lesson of c.lessons) {
    const keys = lesson.skills.filter((k) => t.skills[k])
    if (!keys.length) continue
    for (const [i, key] of keys.entries()) {
      const [label, meaning] = names[key]
      nodes.push({
        key,
        lesson,
        cluster: clusters,
        slot: i,
        size: keys.length,
        label,
        meaning,
        record: t.skills[key],
      })
      for (const previous of keys.slice(0, i)) join(previous, key, lesson.insight)
    }
    clusters++
  }
  for (const row of c.links ?? links[c.id]) join(...row)
  return annotate({ nodes, edges, clusters }, db, c)
}
