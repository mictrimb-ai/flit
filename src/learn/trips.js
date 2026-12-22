import { e, count } from '../ui.js'
import { icon as I } from '../icons.js'
import { catalog } from './catalog.js'
import { track, lessonById } from './state.js'
import { trips, decisions, route, readyFor } from './trip-problems.js'
import { quickContinue } from './quick-ui.js'
import { scene } from './trip-art.js'

const action = (cmd, id, label, style = 'primary', icon = 'ArrowRight') =>
  `<button type="button" data-learn="${cmd}" data-key="${id}" class="${style}">${label}${I(icon, 17)}</button>`
const back = `<button type="button" class="back-link" data-learn="back">${I('ArrowLeft', 17)}Courses</button>`
const source = (spec) => {
  const course = catalog.find((c) => c.id === spec.course)
  return { course, lesson: lessonById(course, spec.lesson) }
}
export function methodNote(spec) {
  const { course, lesson } = source(spec)
  return `<p class="trip-connection">${I('BookOpen', 18)}<span>${e(course.title)} · ${e(lesson.title)}</span></p>`
}
export function tripInvitation(db, c, lesson) {
  const match = Object.entries(decisions).find(([, s]) => s.course === c.id && s.lesson === lesson.id)
  if (!match) return ''
  const [key, spec] = match
  const trip = trips.find((x) => x.id === spec.place)
  const state = track(db, trip),
    busy = state.run && state.run.stage !== 'report'
  const headline = busy
    ? 'Resume your field trip'
    : state.skills[key]
      ? 'Apply this idea again'
      : 'Try this idea in a new setting'
  return `<button type="button" class="new-trip trip-${trip.id}" data-learn="${busy ? 'start-trip' : 'trip-one'}" data-key="${busy ? trip.id : key}">
    <span class="invite-art">${scene(trip.id)}</span>
    <span><small>${headline}</small><strong>${e(busy ? trip.title : spec.title)}</strong></span>${I('ChevronRight', 18)}</button>`
}
function tripCard(db, c) {
  const { items, unlocked, seen, total, independent } = route(db, c)
  const t = track(db, c),
    r = t.run
  const labels = r
    ? r.stage === 'report'
      ? 'View results'
      : 'Resume trip'
    : seen
      ? 'Try another round'
      : 'Start trip'
  const heading = r
    ? r.stage === 'report'
      ? 'Round finished'
      : `Decision ${r.pos + 1} of ${r.items.length}`
    : count(items.length, 'decision') + ' this round'
  const next = Object.values(c.skills).filter((spec) => !readyFor(db, spec))
  const gates = next
    .map((spec) => {
      const { lesson, course } = source(spec)
      return `<li>${action('trip-lesson', course.id + '/' + lesson.id, `<span>${e(lesson.title)}<small>${e(course.title)}</small></span>`, 'link-button', 'ChevronRight')}</li>`
    })
    .join('')
  return `<article class="panel trip-card trip-${c.id}">
 <div class="trip-art">${scene(c.id)}</div><div class="trip-copy">
 <span class="trip-tag">${e(c.tag)}</span>
 <h2>${e(c.title)}</h2><p>${e(c.blurb)}</p>
 <div class="trip-entry">
 ${unlocked ? `<span>${heading}</span>${action('start-trip', c.id, labels)}` : `<span class="trip-empty">${I('BookOpen', 18)}Finish a lesson below to start</span>`}
 </div>
 <div class="trip-stamp"><span>${seen} of ${total} tried</span><span>${independent} independent</span></div>
 <div class="trip-meter" aria-hidden="true">${Object.keys(c.skills)
   .map(
     (key) =>
       `<span class="${t.skills[key] ? (t.skills[key].last === 3 ? 'solved' : 'seen') : readyFor(db, c.skills[key]) ? 'ready' : ''}"></span>`,
   )
   .join('')}</div>
 ${gates ? `<details class="trip-gates"><summary>${unlocked ? 'Unlock more decisions' : 'Choose a lesson'} ${I('ChevronDown', 16)}</summary><ul>${gates}</ul></details>` : '<small class="all-ready">All decisions unlocked</small>'}
 </div></article>`
}
export function tripPage(db) {
  const seen = trips.map((c) => route(db, c)).reduce((s, v) => s + v.seen, 0)
  return `<main class="wrapper field-trips">
 ${back}
 <div class="trip-heading"><div><h1>Field trips</h1>
 <p>Put your lessons to work in a new setting. You choose the method. Try up to three decisions in a round, with hints and worked solutions if you need them.</p></div>
 <span>${I('Compass', 19)}${seen} of ${trips.reduce((sum, c) => sum + Object.keys(c.skills).length, 0)} tried</span></div>
 <div class="trip-grid">${trips.map((c) => tripCard(db, c)).join('')}</div>
 <p class="trip-foot">Each completed lesson unlocks one decision. Independent counts your latest first tries without help. Field trips keep their own results and leave review dates and daily goals unchanged.</p>
 </main>`
}

export function tripAside(c, r) {
  return `<section class="panel trip-aside trip-${c.id}">
 <div class="trip-art">${scene(c.id)}</div>
 <div class="trip-copy"><span class="trip-tag">${e(c.tag)}</span><h2>${e(c.title)}</h2>
 <ol>${r.items.map((k, i) => `<li class="${i === r.pos ? 'at' : i < r.pos ? 'past' : ''}"><span>${i < r.pos ? I('Check', 14) : i + 1}</span>${e(c.skills[k].title)}</li>`).join('')}</ol>
 </div></section>`
}
export function tripReport(c, t, db) {
  const r = t.run
  const { seen, total, first } = route(db, c)
  const independent = r.outcomes.filter((o) => o.rating === 3).length
  const missed = r.outcomes.filter((o) => o.rating !== 3)
  const caption = missed.length
    ? 'Return to a decision with different numbers, or revisit the lesson that introduced it.'
    : seen < total
      ? 'Keep exploring to use more of your lessons.'
      : 'You have now tried every decision here. You can return to practice with different numbers.'
  return `<main class="wrapper report trip-report"><section class="panel">
 <div class="finish-scene trip-${c.id}"><div class="backdrop">${scene(c.id)}</div>
 <div class="kicker">${I('Map', 17)}${e(c.title)}</div><h1>Trip report</h1></div>
 <h2>${independent} of ${r.outcomes.length} independent this round</h2>
 <p>${caption}</p>
 <div class="outcomes">${r.outcomes
   .map((o) => {
     const s = c.skills[o.key],
       { lesson, course } = source(s)
     return `<div><div><b>${e(s.title)}</b><small>${e(lesson.title)} · ${e(course.title)}</small></div><span class="grade-${o.rating}">${['', 'Revisit', 'With help', 'Independent'][o.rating]}</span></div>`
   })
   .join('')}</div>
 <p class="report-note">First encounters · ${first} of ${seen} independent. Replaying a decision keeps that first result.</p>
 ${quickContinue(db, r)}
 <div class="finish-actions">
 ${missed.length ? action('trip-retry', c.id, 'Retry with new numbers', 'primary', 'RotateCcw') : action('trip-new', c.id, 'Another round')}
 ${action('trip-done', c.id, 'Field trips', 'secondary', 'Map')}
 ${action('back', '', 'Courses', 'link-button', 'BookOpen')}</div>
 ${missed.length ? `<div class="trip-review">${action('trip-lesson', c.skills[missed[0].key].course + '/' + c.skills[missed[0].key].lesson, `Revisit “${e(source(c.skills[missed[0].key]).lesson.title)}”`, 'link-button', 'BookOpen')}</div>` : ''}
 </section></main>`
}

export function tripProgress(db) {
  if (!db.learning?.trips) return ''
  const tried = trips.map((c) => ({ c, ...route(db, c) })).filter((x) => x.seen)
  if (!tried.length) return ''
  return `<section class="panel block course-progress"><div class="row"><h2>Field trips</h2>${action('trips', '', 'Visit', 'link-button')}</div>
 <p>Independent decisions on first encounter and on your latest try.</p>
 ${tried
   .map(
     ({ c, seen, total, first, independent }) => `<button class="track-row" data-learn="trips">
 <span class="tile-art">${scene(c.id)}</span><span><b>${e(c.title)}</b>
 <small>${seen} of ${total} tried · ${first} on first encounter · ${independent} on latest try</small></span>${I('ChevronRight')}</button>`,
   )
   .join('')}</section>`
}
