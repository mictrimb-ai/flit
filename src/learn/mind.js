import { crossLinks } from '../across/ui.js'
import { guideButton } from './coach.js'
import { explanationControls } from './connect-ui.js'
import { icon as I } from '../icons.js'
import { count, e } from '../ui.js'
import { network, courseNetwork, bandLayout, bandLabels } from './course-network.js'
export { network } from './course-network.js'

const grades = [null, ['Revisit', 'RotateCcw'], ['With help', 'Lightbulb'], ['Independent', 'Check']]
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
    .map(({ a, b, bridge, personal }, index) => {
      const [x, y] = points.get(a)
      const [end, v] = points.get(b)
      const active = pick === a || pick === b
      const bend = (index % 2 ? 1 : -1) * (graph.bands?.length ? 0.036 : 0.075)
      return `<path class="${active ? 'lit' : ''} ${bridge ? 'cross-level' : ''} ${personal ? 'authored' : ''}" d="M${x},${y} Q${(x + end) / 2 + (v - y) * bend},${(y + v) / 2 - (end - x) * bend} ${end},${v}" vector-effect="non-scaling-stroke"/>`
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
function inspector(graph, node, from, allowNew, acrossLinks) {
  const { record: r, lesson, label, key } = node
  const [status, icon] = grades[r.last]
  const connected = graph.edges
    .filter((link) => link.a === key || link.b === key)
    .map((link) => {
      const other = graph.nodes.find((n) => n.key === (link.a === key ? link.b : link.a))
      return { other, reason: link.reason, personal: link.personal }
    })
    .sort(
      (a, b) =>
        Number(b.other.key === from) - Number(a.other.key === from) ||
        Number(!!b.personal) - Number(!!a.personal) ||
        Number(b.other.owner !== node.owner) - Number(a.other.owner !== node.owner) ||
        Number(a.other.lesson === lesson) - Number(b.other.lesson === lesson),
    )
  const nearby = connected
    .map(
      ({ other, personal }) =>
        `<button type="button" data-concept="${other.key}" ${personal ? 'class="personal-link"' : ''}>${personal ? I('Pencil', 13) : ''}${other.owner !== node.owner ? e(other.owner.level) + ' · ' : ''}${e(other.label)}${I('ArrowUpRight', 14)}</button>`,
    )
    .join('')
  return `<section class="mind-info" tabindex="-1" aria-label="Selected concept">
 <div class="mind-state score-${r.last}">${I(icon, 15)}${status}</div>
 <h3>${e(label)}</h3><small>${node.owner ? e(node.owner.level) + ' · ' : ''}${e(lesson.title)}</small>
 <p>${e(node.meaning)}</p>
 <div class="mind-record">${r.independent} of ${r.seen} independent${r.selfCheck ? ' · Self-checked' : ''}${r.afterGuide ? ' · After guided practice' : ''}${r.repeated ? ' · Repeated after a day' : ''}</div>
 <button type="button" class="primary" data-learn="single" ${node.owner ? 'data-course="' + node.owner.id + '"' : ''} data-key="${node.skill ?? key}">${I('Play', 15, true)}Practice this idea</button>
 ${guideButton(node.skill ?? key, label, node.owner)}
 ${explanationControls(node, connected, allowNew)}
 ${
   connected.length
     ? `<h4>Connected ideas</h4><div class="mind-links">${nearby}</div>
 ${connected[0].reason ? `<p class="mind-why"><b>With ${e(connected[0].other.label)}</b> · ${e(connected[0].reason)}</p>` : ''}`
     : '<p>Another related idea will add a connection here.</p>'
 }
 ${acrossLinks}
 <button class="link-button mind-return" type="button" data-return-map>Back to bubbles ${I('ArrowUp', 15)}</button>
 </section>`
}
export function mapContent(c, t, selected, from, db, scope) {
  const local = network(c, t, db)
  const atlas = db ? courseNetwork(db, c) : null
  const toggle = atlas?.nodes.length > local.nodes.length
  const all = toggle && (scope === 'all' || (!local.nodes.length && !scope))
  const graph = all ? atlas : local
  const { nodes, edges, clusters } = graph
  const selectors = toggle
    ? `<div class="map-scope" role="group" aria-label="Map scope">
 <button type="button" data-map-scope="level" aria-pressed="${!all}">${e(c.level)} · ${local.nodes.length}</button>
 <button type="button" data-map-scope="all" aria-pressed="${!!all}">All levels · ${atlas.nodes.length}</button></div>`
    : ''
  if (!nodes.length)
    return `${selectors}<div class="map-empty">${I('Waypoints', 30)}<p>Finish a problem to add your first idea. Each new concept connects to the ones you’ve met.</p></div>`
  const node =
    nodes.find((n) => n.key === selected) ??
    nodes.reduce((a, b) => ((a.record.at ?? 0) > (b.record.at ?? 0) ? a : b))
  const wideBands = all ? bandLayout(graph, 6) : null,
    slimBands = all ? bandLayout(graph, 3) : null
  const wide = all ? wideBands.points : layout(graph, false),
    narrow = all ? slimBands.points : layout(graph, true)
  const linked = new Set(
    edges.flatMap((edge) => ([edge.a, edge.b].includes(node.key) ? [edge.a, edge.b] : [])),
  )
  const bubbles = nodes
    .map((n) => {
      const { key, label, record } = n,
        [x, y] = wide.get(key),
        [u, v] = narrow.get(key)
      const [text, icon] = grades[record.last]
      return `<button type="button" data-concept="${key}" aria-label="${n.owner ? e(n.owner.level) + ' · ' : ''}${e(label)} · ${text}" aria-pressed="${node.key === key}" class="bubble score-${record.last} ${linked.has(key) ? 'near' : ''}" style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">${I(icon, 15)}<span>${e(label)}</span></button>`
    })
    .join('')
  const legend = [1, 2, 3]
    .map(
      (score) =>
        `<span class="score-${score}">${I(grades[score][1], 15)}${grades[score][0]} · ${nodes.filter((n) => n.record.last === score).length}</span>`,
    )
    .join('')
  return `${selectors}<div class="mind-body ${all ? 'all-bands' : ''}"><div class="mind-sky">
 <div class="mind-legend">${legend}</div>
 ${all ? '<div class="band-scroll" tabindex="0" role="region" aria-label="All learned concepts">' : ''}
 <div class="mind-plot ${clusters >= 4 ? 'double' : ''}" style="--rows:${all ? slimBands.rows : clusters};--band-rows:${wideBands?.rows ?? 1}">${all ? bandLabels(wideBands, slimBands) : ''}${strands(graph, wide, node.key, false, 'wide-web')}${strands(graph, narrow, node.key, false, 'slim-web')}${bubbles}</div>${all ? '</div>' : ''}
 <p>${edges.some((l) => l.personal) ? 'Purple lines are yours. ' : ''}${all ? 'Dashed lines connect levels.' : 'Choose a bubble to see its links.'} Borders show your latest first attempt.</p>
 </div>${inspector(graph, node, from, atlas?.nodes.length > 1, db ? crossLinks(db, all ? node.key : c.id + '/' + node.key) : '')}</div>`
}
export function mindMap(c, t, db) {
  const graph = network(c, t, db)
  const n = graph.nodes.length
  const across = db ? courseNetwork(db, c) : null
  const total = across?.nodes.length ?? n
  const own = across?.edges.filter((l) => l.personal).length
  return `<details class="mind-map panel" data-track="${c.id}"><summary>
 <span class="mind-symbol">${I('Waypoints', 23)}</span><span><strong>Concept map</strong>
 <small>${total > n && n ? e(c.level) + ' · ' : ''}${n ? count(n, 'concept') + ' · ' + count(graph.edges.length, 'connection') : total ? 'No attempts at this level' : 'See ideas connect as you learn'}${total > n ? ' · ' + total + ' across levels' : ''}${own ? ' · ' + count(own, 'personal link') : ''}</small></span>
 ${n ? strands(graph, layout(graph, false), null, true, 'mini-web') : ''}
 <span class="mind-chevron">${I('ChevronDown', 20)}</span></summary>
 <div class="mind-stage">${mapContent(c, t, undefined, undefined, db)}</div></details>`
}
