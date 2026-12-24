import { icon as I } from '../icons.js'
import { count, e } from '../ui.js'
import { concepts, links } from './concepts.js'

const grades = [null, ['Revisit', 'RotateCcw'], ['With help', 'Lightbulb'], ['Independent', 'Check']]
export function network(c, t) {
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
  return { nodes, edges, clusters }
}
// Place nearby ideas together. Mirror the second row so connected lessons
// meet at the end of the first row. Compact empty clusters when studying out of order.
function layout({ nodes, clusters }, phone) {
  const cols = clusters === 4 ? 2 : Math.min(3, clusters)
  const result = new Map()
  let serial = 0
  for (const node of nodes) {
    const { cluster: g, slot: i, size: n } = node
    let x, y
    if (phone) {
      x = (i + (3 - n) / 2 + 0.5) / 3
      y = (g + 0.5 + (n === 1 ? 0 : (i === 1 ? -0.06 : 0.06) * (g % 2 ? -1 : 1))) / clusters
    } else {
      const lower = g >= cols
      const col = lower ? cols - 1 - (g % cols) : g
      const dx = n === 1 || i === 2 ? 0 : i === 0 ? -0.245 : 0.245
      x = (col + 0.5 + dx * (cols === 1 ? 0.76 : 1)) / cols
      const dy = n === 3 ? (i === 2 ? 0.23 : -0.2) : n === 2 ? (i ? 0.12 : -0.12) : 0
      y = (lower ? 1.5 - dy : 0.5 + dy) / (clusters > cols ? 2 : 1)
      if (cols > 1) y += (serial % 3 === 1 ? 0.023 : -0.01) * (g % 2 ? -1 : 1)
    }
    serial++
    result.set(node.key, [x * 100, y * 100])
  }
  return result
}
function strands(graph, points, pick, mini = false, cls = '') {
  const lines = graph.edges
    .map(({ a, b }, index) => {
      const [x, y] = points.get(a)
      const [end, v] = points.get(b)
      const active = pick === a || pick === b
      const bend = (index % 2 ? 1 : -1) * 0.075
      return `<path class="${active ? 'lit' : ''}" d="M${x},${y} Q${(x + end) / 2 + (v - y) * bend},${(y + v) / 2 - (end - x) * bend} ${end},${v}" vector-effect="non-scaling-stroke"/>`
    })
    .join('')
  const dots = mini
    ? graph.nodes
        .map((n) => {
          const [x, y] = points.get(n.key)
          return `<ellipse class="score-${n.record.last}" cx="${x}" cy="${y}" rx="2.7" ry="6.4"/>`
        })
        .join('')
    : ''
  return `<svg class="strands ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}${dots}</svg>`
}
function inspector(graph, node, from) {
  const { record: r, lesson, label, key } = node
  const [status, icon] = grades[r.last]
  const connected = graph.edges
    .filter((link) => link.a === key || link.b === key)
    .map((link) => {
      const other = graph.nodes.find((n) => n.key === (link.a === key ? link.b : link.a))
      return { other, reason: link.reason }
    })
    .sort(
      (a, b) =>
        Number(b.other.key === from) - Number(a.other.key === from) ||
        Number(a.other.lesson === lesson) - Number(b.other.lesson === lesson),
    )
  const nearby = connected
    .map(
      ({ other }) =>
        `<button type="button" data-concept="${other.key}">${e(other.label)}${I('ArrowUpRight', 14)}</button>`,
    )
    .join('')
  return `<section class="mind-info" tabindex="-1" aria-label="Selected concept">
 <div class="mind-state score-${r.last}">${I(icon, 15)}${status}</div>
 <h3>${e(label)}</h3><small>${e(lesson.title)}</small>
 <p>${e(node.meaning)}</p>
 <div class="mind-record">${r.independent} of ${r.seen} independent${r.selfCheck ? ' · Self-checked' : ''}${r.repeated ? ' · Repeated after a day' : ''}</div>
 <button type="button" class="primary" data-learn="single" data-key="${key}">${I('Play', 15, true)}Practice this idea</button>
 ${
   connected.length
     ? `<h4>Connected ideas</h4><div class="mind-links">${nearby}</div>
 <p class="mind-why"><b>With ${e(connected[0].other.label)}</b> · ${e(connected[0].reason)}</p>`
     : '<p>Another related idea will add a connection here.</p>'
 }
 <button class="link-button mind-return" type="button" data-return-map>Back to bubbles ${I('ArrowUp', 15)}</button>
 </section>`
}
export function mapContent(c, t, selected, from) {
  const graph = network(c, t)
  const { nodes, edges, clusters } = graph
  if (!nodes.length)
    return `<div class="map-empty">${I('Waypoints', 30)}<p>Finish a problem to add your first idea. Each new concept connects to the ones you’ve met.</p></div>`
  const node =
    nodes.find((n) => n.key === selected) ??
    nodes.reduce((a, b) => ((a.record.at ?? 0) > (b.record.at ?? 0) ? a : b))
  const wide = layout(graph, false),
    narrow = layout(graph, true)
  const linked = new Set(
    edges.flatMap((edge) => ([edge.a, edge.b].includes(node.key) ? [edge.a, edge.b] : [])),
  )
  const bubbles = nodes
    .map((n) => {
      const { key, label, record } = n,
        [x, y] = wide.get(key),
        [u, v] = narrow.get(key)
      const [text, icon] = grades[record.last]
      return `<button type="button" data-concept="${key}" aria-label="${e(label)} · ${text}" aria-pressed="${node.key === key}" class="bubble score-${record.last} ${linked.has(key) ? 'near' : ''}" style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">${I(icon, 15)}<span>${e(label)}</span></button>`
    })
    .join('')
  const legend = [1, 2, 3]
    .map(
      (score) =>
        `<span class="score-${score}">${I(grades[score][1], 15)}${grades[score][0]} · ${nodes.filter((n) => n.record.last === score).length}</span>`,
    )
    .join('')
  return `<div class="mind-body"><div class="mind-sky">
 <div class="mind-legend">${legend}</div>
 <div class="mind-plot ${clusters >= 4 ? 'double' : ''}" style="--rows:${clusters}">${strands(graph, wide, node.key, false, 'wide-web')}${strands(graph, narrow, node.key, false, 'slim-web')}${bubbles}</div>
 <p>Choose a bubble to see its links. Borders show your latest first attempt.</p>
 </div>${inspector(graph, node, from)}</div>`
}
export function mindMap(c, t) {
  const graph = network(c, t)
  const n = graph.nodes.length
  return `<details class="mind-map panel" data-track="${c.id}"><summary>
 <span class="mind-symbol">${I('Waypoints', 23)}</span><span><strong>Concept map</strong>
 <small>${n ? count(n, 'concept') + ' · ' + count(graph.edges.length, 'connection') : 'See ideas connect as you learn'}</small></span>
 ${n ? strands(graph, layout(graph, false), null, true, 'mini-web') : ''}
 <span class="mind-chevron">${I('ChevronDown', 20)}</span></summary>
 <div class="mind-stage">${mapContent(c, t)}</div></details>`
}
