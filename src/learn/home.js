import { icon as I } from '../icons.js'
import { count, e } from '../ui.js'
import { delayText } from '../engine.js'
import { track, earned, knownSkills, dueSkills, needsWork, nextLesson, lessonById } from './state.js'
import { mindMap } from './mind.js'
import { deckPanel } from './shelf.js'
import { recallPanel } from './keep.js'
import { quickBanner } from './quick-ui.js'
import { evidence, skillDetails } from './evidence.js'
import { trips } from './trip-problems.js'
import { cover } from './posters.js'
import { levelPath } from './levels-ui.js'
import { family } from './advancement.js'
import { catalog, allCourses, preferred, findCourse } from './catalog.js'
export const jump = (cmd, title, style = 'primary', icon = 'ArrowRight', id = '') =>
  `<button type="button" data-learn="${cmd}" data-key="${id}" class="${style}">${title}${icon ? I(icon, 17) : ''}</button>`
export const line = (n, total) =>
  `<span class="meter"><span style="width:${Math.min(100, (100 * n) / total)}%"></span></span>`
export const dueTotal = (db) => allCourses.reduce((sum, c) => sum + dueSkills(track(db, c)).length, 0)
export function selected(db) {
  return findCourse(db.learning?.selected) || catalog[0]
}
function mainAction(t, c) {
  if (t.run?.stage === 'report') return jump('resume', 'View results')
  if (t.run) return jump('resume', t.run.kind === 'lesson' ? 'Resume lesson' : 'Resume practice')
  const next = nextLesson(t, c)
  if (next === -1) {
    const [key] = evidence(c, t).revisit
    return key
      ? jump('single', 'Practice one skill', 'primary', 'Play', key)
      : jump('fresh', 'Practice course')
  }
  return jump(
    'lesson',
    next ? 'Continue learning' : c.base ? 'Start level' : 'Start course',
    'primary',
    'ArrowRight',
    next,
  )
}
function feature(c, t, detail, alternative, db) {
  const activeTrip = trips.find((trip) => {
    const run = track(db, trip).run
    return run && run.stage !== 'report'
  })
  const fieldButton = activeTrip
    ? jump('start-trip', 'Resume trip', 'link-button', 'Compass', activeTrip.id)
    : jump('trips', 'Field trips', 'link-button', 'Compass')
  const done = earned(t, c),
    total = c.lessons.length
  return `<div class="feature course-${family(c)}">
 <div class="backdrop">${cover(family(c))}</div>
 <div class="feature-copy">
 <div class="level">${I('GraduationCap', 19)}${c.subject}<span>·</span>${c.level}</div>
 <h1>${c.title}</h1>
 <p>${c.description}</p>
 <div class="meta"><span>${I('BookOpen', 16)}${total} lessons</span><span>${I('Clock', 16)}About ${c.time} min</span>${done ? `<span>${I('CheckCircle', 16)}${done} finished</span>` : ''}</div>
 <div class="feature-cta">${mainAction(t, c)}${alternative ? jump('browse', 'Switch course', 'link-button', '') : !detail ? jump('outline', 'View lessons', 'link-button', '', '') : ''}${fieldButton}</div>
 </div></div>`
}
function path(db, c, t, suggestion = '') {
  const done = earned(t, c)
  const selected =
    t.run?.kind === 'lesson' && t.run.stage !== 'report'
      ? c.lessons.findIndex((l) => l.id === t.run.lesson)
      : nextLesson(t, c)
  const lessons = c.lessons
    .map((l, i) => {
      const complete = t.done[l.id],
        active = i === selected
      return `<li class="${active ? 'current-stop' : ''} ${complete ? 'arrived' : ''}"><button data-learn="lesson" data-key="${i}" ${active ? 'aria-current="step"' : ''}>
    <span class="stop">${complete ? I('Check', 19) : i + 1}</span>
    <span class="stop-copy"><strong>${l.title}</strong><small>${l.teaser}</small></span>
    <span class="go-stop" aria-hidden="true">${active ? I('Play', 16, true) : I('ChevronRight', 19)}</span></button></li>`
    })
    .join('')
  return `<div class="path-layout"><section class="panel itinerary"><div class="row"><h2>Course path</h2><span>${done} of ${c.lessons.length} complete</span></div>
 <ol>${lessons}</ol>${skillDetails(c, t)}</section>
 <div class="route-side">${suggestion}${reviewPanel(c, t)}${deckPanel(db, c, t)}${recallPanel(db, c)}
 <section class="panel block prerequisites"><h2>Before you start</h2><p>${e(c.requires)}</p>
 <h3>By the end, you can</h3><p>${e(c.finish)}</p></section>
 </div></div>`
}
function reviewPanel(c, t) {
  const ready = dueSkills(t).length,
    hard = needsWork(t).length,
    seen = knownSkills(t).length,
    run = t.run
  const upNext = Math.min(
    ...Object.values(t.skills)
      .filter((v) => v.s)
      .map((v) => v.s.due),
  )
  const label =
    run && run.stage !== 'report'
      ? run.kind === 'lesson'
        ? lessonById(c, run.lesson).title
        : 'Practice underway'
      : ''
  const msg = ready
    ? count(ready, 'skill') + ' ready to revisit.'
    : !seen
      ? 'Complete a lesson to schedule short reviews with fresh problems.'
      : Number.isFinite(upNext)
        ? 'Next review in ' + delayText(upNext - Date.now()) + '.'
        : 'Continue with another lesson when you’re ready.'
  return `<section class="panel block review-panel"><div class="row"><h2>Spaced review</h2>${I('BrainCircuit', 25)}</div><p>${msg}</p>
 ${label ? `<p>In progress · ${e(label)}</p>` : ''}
 ${ready ? jump('review', 'Review now', 'primary', 'ArrowRight') : ''}
 ${hard ? jump('weak', 'Practice tricky skills · ' + hard, 'secondary', 'RotateCcw') : ''}
 ${seen ? jump('fresh', 'Mix learned skills', 'link-button', 'Shuffle') : ''}</section>`
}
export function cardTile(c, t) {
  const n = earned(t, c),
    total = c.lessons.length
  return `<button type="button" data-learn="choose" data-key="${c.id}" class="panel tile course-${family(c)}">
 <span class="tile-art">${cover(family(c))}</span>
 <span class="tile-copy">
 <span class="tile-subject">${c.subject} · ${c.level}</span><strong>${c.title}${I('ArrowUpRight', 19)}</strong>
 <span class="tile-desc">${c.description}</span>
 ${dueSkills(t).length ? `<span class="due-label">${count(dueSkills(t).length, 'skill')} due for review</span>` : t.run && t.run.stage !== 'report' ? '<span class="due-label">In progress</span>' : ''}
 <span class="tile-bottom">${n ? `${n} / ${total} lessons ${line(n, total)}` : `${I('BookOpen', 16)} ${total} lessons <span>·</span> ${c.time} min`}</span>
 </span>
 </button>`
}
export function home(db, detail, subject) {
  const c = selected(db),
    t = track(db, c),
    only = catalog.length === 1
  const others = catalog
    .filter((x) => x.id !== family(c) && (!subject || x.subject === subject))
    .map((course) => preferred(db, course))
  const paired = !detail && catalog.length >= 2 && catalog.length <= 3
  const subjects = [...new Set(catalog.map((s) => s.subject))]
  const ready = dueTotal(db)
  return `<main class="wrapper course-home">
 ${detail ? '' : quickBanner(db)}
 ${!only && detail ? `<button class="back-link" data-learn="back">${I('ArrowLeft', 17)}All courses</button>` : ''}
 ${feature(c, t, detail || only || paired, paired, db)}
 ${levelPath(db, c)}
 ${mindMap(c, t, db)}
 ${
   detail || only || paired
     ? path(
         db,
         c,
         t,
         paired
           ? `<div class="next-course ${others.length > 1 ? 'course-stack' : ''}"><h2>More to explore</h2>${others.map((course) => cardTile(course, track(db, course))).join('')}</div>`
           : '',
       )
     : `${ready ? `<div class="reminder">${I('BrainCircuit', 24)}${count(ready, 'skill')} due for review ${jump('choose-review', 'Review skills', 'inline-link')}</div>` : ''}
 <div class="row catalog-head"><h2>Explore courses</h2>
 ${subjects.length > 1 ? `<div class="switch">${['', ...subjects].map((v) => `<button data-learn="filter" data-key="${v}" aria-pressed="${v === subject}">${v || 'All'}</button>`).join('')}</div>` : ''}</div>
 <div class="catalog">${others.map((c) => cardTile(c, track(db, c))).join('')}</div>`
 }
 </main>`
}
export function progressPanel(db) {
  const started = allCourses.filter((c) => knownSkills(track(db, c)).length > 0)
  if (!started.length) return ''
  return `<section class="panel block course-progress"><h2>Course activity</h2><p>Latest first attempts, including practice. Open a course for the skill breakdown.</p>
 ${started
   .map((c) => {
     const t = track(db, c),
       all = Object.keys(c.skills).length,
       { seen: n, independent: success, repeated } = evidence(c, t)
     const due = dueSkills(t).length
     return `<button class="track-row" data-learn="choose" data-key="${c.id}">
 <span class="tile-art">${cover(family(c))}</span><span><b>${c.title} · ${c.level}</b>
 <small>${n} of ${all} skills seen · ${success} independent · ${repeated} after a day</small>${line(success, all)}</span>
 <span>${due} due</span>${I('ChevronRight')}</button>`
   })
   .join('')}</section>`
}
