import { due } from '../engine.js'
import { allCourses, levelsFor } from '../learn/catalog.js'
import { milestones, unlocked } from '../learn/advancement.js'
import { trips } from '../learn/trip-problems.js'
import { sessionPlan } from '../learn/quick.js'
import { nextLesson, track } from '../learn/state.js'

// Browsing an outline sets the course selection. Only actual practice should
// change Home, so use timestamps from runs and answers, never that preference.
function recent(db) {
  return [...allCourses, ...trips]
    .map((course) => {
      const t = track(db, course)
      const latest = Math.max(
        t.run?.started ?? 0,
        ...Object.values(t.skills).map((s) => s.at ?? 0),
        ...Object.values(t.done).map((entry) => entry.at),
      )
      return { course, t, latest }
    })
    .filter(
      ({ course, t }) => (t.run || t.attempts || Object.keys(t.done).length) && unlocked(db, course),
    )
    .sort(
      (a, b) =>
        b.latest - a.latest ||
        Number(b.course.id === db.learning?.selected) - Number(a.course.id === db.learning?.selected),
    )
}

function nextDeck(db, now) {
  const counts = new Map()
  for (const c of db.cards) {
    if (due(c, now)) counts.set(c.deck, (counts.get(c.deck) ?? 0) + 1)
  }
  const deck =
    db.decks.find((d) => d.id === db.current && counts.has(d.id)) ??
    db.decks.find((d) => counts.has(d.id))
  if (deck) return { kind: 'deck', deck, total: counts.get(deck.id) }
  return db.cards.length ? { kind: 'caught-up' } : null
}

export function nextStep(db, now = Date.now()) {
  const plan = sessionPlan(db, now)
  if (plan?.saved && plan.next) return { kind: 'quick', plan }
  const history = recent(db)
  const active = history.find(({ t }) => t.run && t.run.stage !== 'report')
  if (active) return { kind: 'resume', ...active }
  // A fresh field decision can appear after every lesson. Let learners keep
  // moving through the course unless there is an actual scheduled review.
  if (
    plan?.next &&
    plan.remaining.some((item) => item.kind === 'skill' || (item.kind === 'card' && item.base > 0))
  )
    return { kind: 'quick', plan }

  const journey = history.find(({ course }) => !course.trip)
  if (journey) {
    const { course, t } = journey
    const index = nextLesson(t, course)
    if (index !== -1) return { kind: 'lesson', course, index, t }
    const next = levelsFor(course).find((c) => c.previous === course)
    if (next) {
      const goal = milestones(db, course)
      if (!goal.met) return { kind: 'practice', course, goal, next }
      if (!history.some((i) => i.course === next)) return { kind: 'unlock', course, next }
    }
    const unfinished = history.find(
      ({ course: c, t: record }) => !c.trip && nextLesson(record, c) !== -1,
    )
    if (unfinished)
      return { kind: 'lesson', ...unfinished, index: nextLesson(unfinished.t, unfinished.course) }
  }
  if (plan?.next) return { kind: 'quick', plan }
  const cards = nextDeck(db, now)
  if (cards?.kind === 'deck') return cards
  if (journey) return { kind: 'finished', course: journey.course }
  return cards ?? { kind: 'new' }
}
