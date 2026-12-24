import { day, due } from '../engine.js'
import { idString } from '../notes.js'
import { trips, readyFor } from './trip-problems.js'
import { allCourses as catalog } from './catalog.js'

// A plan contains references and starting counters only. The scheduler and
// actual activity records remain authoritative after undo, restore, or review elsewhere.
const collection = (db, kind) => (kind === 'trip' ? db.learning?.trips : db.learning?.tracks)
const working = (t) => t?.run && t.run.stage !== 'report'
const tripCourse = (item) => (item.kind === 'trip' ? trips : catalog).find((c) => c.id === item.owner)
const startCount = (kind, record) => (kind === 'trip' ? record?.seen || 0 : record?.s?.reps || 0)
const origin = (db, card) => (card.group ? db.notes?.[card.group]?.courseSource : card.courseSource)
const ref = (kind, owner, key, record) => ({ kind, owner, key, base: startCount(kind, record) })

function findTrip(db, now) {
  const possible = []
  for (const place of trips) {
    const t = db.learning?.trips?.[place.id]
    if (working(t)) continue
    for (const [key, spec] of Object.entries(place.skills)) {
      if (!readyFor(db, spec)) continue
      const source = db.learning.tracks[spec.course].done[spec.lesson]
      const last = t?.skills[key]
      if (last && now - last.at < 86400000) continue
      possible.push({
        item: ref('trip', place.id, key, last),
        when: last?.at ?? source.at,
        rank: !last ? 0 : last.last === 3 ? 2 : 1,
      })
    }
  }
  return possible.sort((a, b) => a.rank - b.rank || a.when - b.when)[0]?.item
}
function findSkill(db, now) {
  const choices = []
  for (const c of catalog) {
    const t = db.learning?.tracks?.[c.id]
    if (!t || working(t)) continue
    for (const [key, s] of Object.entries(t.skills)) {
      if (s.s && due(s, now)) choices.push({ item: ref('skill', c.id, key, s), when: s.s.due })
    }
  }
  return choices.sort((a, b) => a.when - b.when)[0]?.item
}
function findCards(db, now) {
  // Start with scheduled reviews. New cards require an explicit lesson save.
  // Take at most one sibling from each linked cloze or occlusion note.
  const candidates = db.cards
    .filter((card) => due(card, now) && (card.s || origin(db, card)))
    .sort((a, b) => (a.s?.due ?? Infinity) - (b.s?.due ?? Infinity))
  const seen = new Set()
  const items = []
  for (const c of candidates) {
    if (c.group && seen.has(c.group)) continue
    if (c.group) seen.add(c.group)
    items.push(ref('card', c.deck, c.id, c))
    if (items.length === 3) break
  }
  return items
}
export function suggest(db, now = Date.now()) {
  const items = [findTrip(db, now), findSkill(db, now), ...findCards(db, now)].filter(Boolean)
  return items.length ? { at: now, items } : null
}
export function validateQuick(db) {
  if (db.quick === undefined) return
  const q = db.quick
  const bad = () => {
    throw Error('Incompatible quick session. Nothing was replaced.')
  }
  if (
    !q ||
    !Number.isSafeInteger(q.at) ||
    q.at < 0 ||
    q.at > 8640000000000000 ||
    !Array.isArray(q.items) ||
    !q.items.length ||
    q.items.length > 5
  )
    bad()
  const seen = new Set()
  let at = -1,
    cards = 0
  for (const item of q.items) {
    if (
      !item ||
      !idString(item.owner) ||
      !idString(item.key) ||
      !Number.isSafeInteger(item.base) ||
      item.base < 0
    )
      bad()
    const pos = ['trip', 'skill', 'card'].indexOf(item.kind)
    if (pos < 0 || pos < at || (pos === at && pos !== 2)) bad()
    at = pos
    if (pos === 2) {
      if (seen.has(item.key) || ++cards > 3) bad()
      seen.add(item.key)
    } else {
      const c = tripCourse(item)
      if (!c || !Object.hasOwn(c.skills, item.key)) bad()
    }
  }
}
export function describeItem(db, plan, item, now = Date.now()) {
  const { kind, owner, key, base } = item
  if (kind === 'card') {
    const card = db.cards.find((c) => c.id === key)
    if (!card || card.deck !== owner) return 'unavailable'
    if (startCount(kind, card) > base) return 'done'
    if (!due(card, now) || startCount(kind, card) !== base || (!card.s && !origin(db, card)))
      return 'unavailable'
    return 'ready'
  }
  const t = collection(db, kind)?.[owner],
    record = t?.skills[key]
  if (startCount(kind, record) > base) return 'done'
  if (startCount(kind, record) !== base) return 'unavailable'
  if (kind === 'trip' ? !readyFor(db, tripCourse(item).skills[key]) : !record?.s || !due(record, now))
    return 'unavailable'
  if (working(t)) {
    const r = t.run
    return r.quick === plan.at &&
      r.items.length === 1 &&
      r.items[0] === key &&
      r.kind === (kind === 'trip' ? 'trip' : 'review')
      ? 'resume'
      : 'busy'
  }
  return 'ready'
}
export function readPlan(db, plan, now = Date.now()) {
  if (!plan) return null
  const rows = plan.items.map((item) => ({ ...item, status: describeItem(db, plan, item, now) }))
  const remaining = rows.filter((row) => ['ready', 'resume'].includes(row.status))
  const done = rows.filter((row) => row.status === 'done').length
  return {
    plan,
    rows,
    remaining,
    done,
    next: remaining[0],
    busy: rows.some((row) => row.status === 'busy'),
    unavailable: rows.filter((row) => row.status === 'unavailable').length,
  }
}
export function sessionPlan(db, now = Date.now()) {
  const old = readPlan(db, db.quick, now)
  if (old && (old.next || old.busy || day(new Date(old.plan.at)) === day(new Date(now))))
    return { ...old, saved: true }
  const fresh = readPlan(db, suggest(db, now), now)
  return fresh ? { ...fresh, saved: false } : null
}
