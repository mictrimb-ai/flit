import { makeCard } from '../engine.js'
import { family } from './advancement.js'
import { courseDeck } from './decks.js'

// Each unordered pair has one personal explanation. Original course text
// stays separate so a learner can compare it with their own account.
export const explanationLimit = 600
const pair = (a, b) => [a, b].sort().join('|')
export const personalLink = (db, a, b) =>
  db.learning?.connections?.find((row) => pair(a, b) === pair(row.a, row.b))
export const copiedCard = (db, a, b) =>
  db.cards.find((c) => c.courseSource === 'connection:' + pair(a, b))
export function validConnections(learning, catalog) {
  const list = learning.connections
  if (list === undefined) return true
  if (!Array.isArray(list)) return false
  const endpoints = new Map()
  for (const c of catalog) {
    for (const key of Object.keys(c.skills)) {
      if (learning.tracks[c.id]?.skills?.[key]) endpoints.set(c.id + '/' + key, family(c))
    }
  }
  if (list.length > Math.max(0, (endpoints.size * (endpoints.size - 1)) / 2)) return false
  const known = new Set()
  for (const link of list) {
    if (
      !link ||
      typeof link.text !== 'string' ||
      !link.text.trim() ||
      link.text.length > explanationLimit
    )
      return false
    const { a, b } = link
    if (a === b || !endpoints.has(a) || endpoints.get(a) !== endpoints.get(b) || known.has(pair(a, b)))
      return false
    known.add(pair(a, b))
  }
  return true
}
export function annotate(graph, db, level) {
  const notes = db?.learning?.connections
  if (!notes?.length) return graph
  const index = new Map(graph.edges.map((edge) => [pair(edge.a, edge.b), edge]))
  const lookup = new Map(graph.nodes.map((n) => [level ? level.id + '/' + n.key : n.key, n.key]))
  for (const link of notes) {
    const a = lookup.get(link.a),
      b = lookup.get(link.b)
    if (!a || !b) continue
    const existing = index.get(pair(a, b))
    if (existing) existing.personal = link.text
    else
      graph.edges.push({
        a,
        b,
        personal: link.text,
        bridge: link.a.split('/')[0] !== link.b.split('/')[0],
      })
  }
  return graph
}
export function saveExplanation(db, graph, a, b, raw, copy = false) {
  const first = graph.nodes.find((n) => n.key === a)
  const second = graph.nodes.find((n) => n.key === b)
  if (!first || !second || a === b || family(first.owner) !== family(second.owner))
    throw Error('Choose two different ideas you have tried in this course.')
  const text = raw.trim()
  if (!text || text.length > explanationLimit) throw Error('Write a connection in 1 to 600 characters.')
  const old = personalLink(db, a, b)
  const deck = courseDeck(db, first.owner)
  const prior = copiedCard(db, a, b)
  if (copy && !deck) throw Error('Restore the course deck before saving a card.')
  if (copy && !prior) {
    const prompt = `How do “${first.label}” and “${second.label}” connect in ${first.owner.title}?`
    const context = `Your explanation · ${first.owner.level}${first.owner === second.owner ? '' : ' and ' + second.owner.level}\n${first.label} — ${first.meaning}\n${second.label} — ${second.meaning}`
    const card = makeCard(deck.id, prompt, text, '', context)
    card.courseSource = 'connection:' + pair(a, b)
    db.cards.push(card)
  }
  db.learning.connections ??= []
  if (old) old.text = text
  else db.learning.connections.push({ a, b, text })
  return { copied: !!(copy && !prior), updated: !!old }
}
export function removeExplanation(db, a, b) {
  const old = personalLink(db, a, b)
  if (old) db.learning.connections = db.learning.connections.filter((note) => note !== old)
}
