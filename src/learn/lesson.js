import { guideButton } from './coach.js'
import { icon as I } from '../icons.js'
import { e, count, btn } from '../ui.js'
import { availableNotes, suggestions } from './recall.js'
import { quickContinue } from './quick-ui.js'
import { tripReport, tripAside, methodNote, tripInvitation } from './trips.js'
import { courseSummary, evidence } from './evidence.js'
import { cover } from './posters.js'
import { jump, line } from './home.js'
import { railModels } from './rail-models.js'
import { currentTask, inspect, lessonById, nextLesson, earned } from './state.js'
import { workshop, levelPath } from './levels-ui.js'
import { family } from './advancement.js'
import { pretty } from './answers.js'
import { marketModels } from './market-models.js'
import { festivalModels } from './festival-models.js'
const models = { ...railModels, ...marketModels, ...festivalModels }
export const modelBody = (lesson, r) =>
  lesson.model === 'workshop' ? workshop(lesson, r) : models[lesson.model](r.model)
export function lessonIntro(lesson, r) {
  return `<p class="lead">${lesson.lead}</p><div class="lab">
 <div class="instructions">${I('Compass', 19)} <span>${lesson.instruction}</span></div>
 <div class="lab-body">${modelBody(lesson, r)}</div></div>
 <details class="key-idea"><summary>What to notice</summary><p>${lesson.insight}</p></details>`
}
function stepIndicator(c, r) {
  const current = r.stage === 'model' ? -1 : r.pos
  const rows = [
    ...(r.kind === 'lesson' ? [[-1, 'Explore']] : []),
    ...r.items.map((id, i) => [i, c.skills[id].title]),
  ]
  return `<section class="panel stepper"><h2>${r.kind === 'lesson' ? 'In this lesson' : 'In this round'}</h2>
 <ol>${rows.map(([k, title]) => `<li class="${current === k ? 'here' : k < current ? 'past' : ''}"><span>${k < current ? I('Check', 15) : k < 0 ? I('Compass', 17) : k + 1}</span>${e(title)}</li>`).join('')}</ol></section>`
}
function input(field, i, r) {
  const unit = field.unit
  const hint =
    field.type === 'explain'
      ? 'Use your own words…'
      : field.type === 'linear'
        ? 'Expression in ' + field.variable
        : field.type === 'number'
          ? 'Number or fraction'
          : 'Your answer'
  const value = e(r.draft[i])
  const common = `name="field-${i}" id="field-${i}" aria-describedby="error-field-${i}" autocomplete="off" placeholder="${hint}" maxlength="${field.type === 'explain' ? 2000 : 140}"`
  return `<div><label class="answer-field"><span>${e(field.label)}</span>
 ${field.type === 'explain' ? `<textarea rows="2" ${common}>${value}</textarea>` : `<span class="input-wrap"><input type="text" spellcheck="false" ${common} value="${value}">${unit ? `<span>${e(unit)}</span>` : ''}</span>`}</label>
 <p id="error-field-${i}" role="alert"></p></div>`
}
const why = (task, open = false) =>
  `<details class="solution" ${open ? 'open' : ''}><summary>Worked solution ${I('ChevronDown', 18)}</summary><ol>${task.steps.map((s) => `<li>${e(s)}</li>`).join('')}</ol>${task.why ? `<p>${e(task.why)}</p>` : ''}</details>`
const extraOptions = (r, task) => `<div class="support">
 ${!r.hint ? jump('hint', 'Hint', 'link-button', 'Lightbulb') : ''}
 ${r.kind === 'lesson' ? jump('reference', 'Revisit lesson', 'link-button', 'BookOpen') : ''}
 </div>${r.hint ? `<p class="hint-box">${I('Lightbulb', 18)}${e(task.hint)}</p>` : ''}`
function quiz(task, r) {
  return `${r.first ? '<p class="second-shot">Try again from memory. The first attempt is saved when you finish this problem.</p>' : ''}
 <p class="challenge">${e(task.body)}</p>
 <form id="answer-form" novalidate>
 <div class="answer-fields">${task.fields.map((f, i) => input(f, i, r)).join('')}</div>
 ${extraOptions(r, task)}
 <div class="end-row">${jump('show', 'Show solution', 'link-button', '')}
 <button class="primary" type="submit">Check answer ${I('ArrowRight', 17)}</button></div>
 </form>`
}
function feedback(t, c, task) {
  const r = t.run,
    { results, correct, self } = inspect(t, c)
  const title = self
    ? 'Check your reasoning'
    : correct
      ? r.first
        ? 'You got it on the retry'
        : r.hint
          ? 'Solved with a hint'
          : 'That’s right'
      : r.show
        ? 'Here’s one way to solve it'
        : 'Take another look'
  return `<div class="verdict ${self ? 'reflect' : correct ? 'correct' : 'wrong'}">${I(self ? 'BookOpen' : correct ? 'CheckCircle' : 'RotateCcw', 22)}${title}</div>
 <p class="challenge smaller">${e(task.body)}</p>
 <div class="result-fields">${task.fields
   .map((f, i) => {
     const v = results[i],
       a = r.answers[i],
       personal = f.type === 'explain',
       good = v.ok === true
     return `<div class="result-field"><span>${e(f.label)}</span>
   ${a ? `<p>${personal ? 'Your explanation' : good ? 'You wrote' : 'Your answer'} · ${e(a)}${good ? ' ' + I('Check', 16) : ''}</p>` : ''}
   ${!good || f.type === 'linear' ? `<strong>${personal ? 'Key idea · ' : ''}${e(pretty(f))}</strong>` : ''}
   ${!v.ok && v.message && a && !personal ? `<p class="mistake">${e(v.message)}</p>` : ''}</div>`
   })
   .join('')}</div>
 ${why(task, !correct || self || !!r.hint)}
 ${c.trip ? methodNote(c.skills[task.key]) : ''}
 ${self ? '<small>Compare the meaning in your own words. Did you cover the key idea?</small>' : ''}
 <div class="end-row">${self ? jump('retry', 'Try again', 'link-button', 'RotateCcw') + jump('accept', 'My reasoning fits', 'primary', 'Check') : correct ? jump('accept', r.pos + 1 === r.items.length ? 'See results' : 'Continue') : jump('skip', 'Review later', 'link-button', '') + jump('retry', 'Try from memory', 'primary', 'RotateCcw')}</div>`
}
function report(c, t, lesson, db) {
  const { outcomes, kind } = t.run
  const n = outcomes.filter((o) => o.rating === 3).length
  const next = nextLesson(t, c),
    done = earned(t, c)
  const countSkills = outcomes.length
  const finished = done === c.lessons.length && kind === 'lesson'
  const weak = finished ? evidence(c, t).revisit[0] : null
  const heading = finished
    ? weak
      ? 'All lessons explored'
      : 'Course complete'
    : kind === 'lesson'
      ? 'Lesson complete'
      : 'Round complete'
  const actions = `<div class="finish-actions">
 ${weak ? jump('single', 'Practice one skill', 'primary', 'Play', weak) : n < countSkills ? jump('revisit', 'Retry with fresh problems', next === -1 ? 'primary' : 'secondary', 'RotateCcw') : ''}
 ${next >= 0 && kind === 'lesson' ? jump('lesson', 'Next lesson', 'primary', 'ArrowRight', next) : ''}
 ${jump('leave-report', 'Course path', finished && !weak ? 'primary' : 'link-button', 'Route')}</div>`
  const anySelf = outcomes.some((o) => t.skills[o.key]?.selfCheck)
  const picks = suggestions(db, c)
  const notes = lesson ? availableNotes(db, c, lesson.id) : []
  const nCards = notes.filter((item) => !item.saved).flatMap((item) => item.rows).length
  const passed = outcomes.filter((o) => o.counted).length
  return `<main class="wrapper report"><section class="panel">
 ${
   finished
     ? `<div class="finish-scene course-${family(c)}"><div class="backdrop">${cover(family(c))}</div>
 <div class="kicker">${I(weak ? 'Flag' : 'Trophy', 18)}${e(c.title)} · ${c.level}</div><h1>${heading}</h1></div>${courseSummary(c, t, actions)}<h2>This lesson</h2>`
     : `<div class="laurels">${I(n === countSkills ? 'CheckCheck' : 'Flag', 36)}</div><div class="kicker">${e(c.title)} · ${c.level}</div><h1>${heading}</h1>`
 }
 <p>${n} of ${countSkills} solved independently on the first try.${t.run.afterGuide ? ' You tried this problem after guided practice.' : ''}</p>
 ${anySelf ? '<small>You checked your written reasoning against the key idea.</small>' : ''}
 <div class="outcomes">${outcomes.map((o) => `<div><div><b>${e(c.skills[o.key].title)}</b>${o.rating < 3 ? guideButton(o.key, c.skills[o.key].title) : ''}</div><span class="grade-${o.rating}">${['', 'Revisit', 'With help', 'Independent'][o.rating]}</span></div>`).join('')}</div>
 <p class="report-note">${passed ? count(passed, 'skill') + ' scheduled for review. The examples will change when you return.' : 'Extra practice doesn’t change the scheduled review dates.'}</p>
 ${
   notes.length || picks.length
     ? `<div class="report-keeps">
 ${picks.length ? `<div class="report-cards"><span>${I('Lightbulb', 20)}<b>From this round</b></span>${btn('suggested-cards', 'Suggested cards', undefined, 'link-button')}</div>` : ''}
 ${notes.length ? `<div class="report-cards"><span>${I('Layers2', 21)}<b>${nCards ? count(nCards) + ' to keep' : 'Lesson cards saved'}</b></span>${btn('lesson-cards', nCards ? 'Choose cards' : 'View cards', undefined, 'link-button', `data-id="${lesson.id}"`)}</div>` : ''}</div>`
     : ''
 }
 <button type="button" class="link-button show-map" data-learn="map">${I('Waypoints', 17)} View concept map</button>
 ${levelPath(db, c, true)}
 ${quickContinue(db, t.run)}
 ${finished ? '' : actions}
 ${kind === 'lesson' ? tripInvitation(db, c, lesson) : ''}
 </section></main>`
}
export function player(c, t, db) {
  const r = t.run,
    lesson = lessonById(c, r.lesson)
  if (r.stage === 'report') return c.trip ? tripReport(c, t, db) : report(c, t, lesson, db)
  const model = r.stage === 'model',
    task = currentTask(t, c)
  const num = c.lessons.indexOf(lesson) + 1
  const title = c.trip
    ? c.title
    : r.kind === 'lesson'
      ? `Lesson ${num} of ${c.lessons.length}`
      : r.kind === 'review'
        ? 'Spaced review'
        : 'Extra practice'
  const part = model ? 'Explore' : `${c.trip ? 'Decision' : 'Problem'} ${r.pos + 1} of ${r.items.length}`
  const heading = model ? lesson.title : task.title
  const content = model
    ? lessonIntro(lesson, r) + `<div class="end-row">${jump('try', 'Try it yourself')}</div>`
    : r.stage === 'question'
      ? quiz(task, r)
      : feedback(t, c, task)
  return `<main class="wrapper lesson-wrap">
 <div class="row trail">
 <button class="back-link" data-learn="${c.trip ? 'trips' : 'outline'}">${I('ChevronLeft', 18)}${c.trip ? 'Field trips' : e(c.title)}</button>
 ${line(r.pos + (model ? 0 : 1), r.items.length + (r.kind === 'lesson' ? 1 : 0))}
 ${jump(c.trip ? 'trips' : 'outline', 'Save & exit', 'secondary', 'Pause')}
 </div><div class="lesson-layout">
 <section class="panel lesson-card">
 <div class="kicker">${c.base ? c.level + ' · ' : ''}${title} <span>·</span> ${part}</div><h1 tabindex="-1">${e(heading)}</h1>
 ${content}</section>
 <aside class="lesson-side">${c.trip ? tripAside(c, r) : stepIndicator(c, r)}
 <details class="panel scratch" ${r.scratch ? 'open' : ''}><summary>${I('NotebookPen', 18)}Scratchpad ${I('ChevronDown', 17)}</summary>
 <textarea rows="5" aria-label="Scratchpad" id="scratch" placeholder="Work through the steps…" maxlength="4000">${e(r.scratch)}</textarea>
 <small>Saved until the end of this ${r.kind === 'lesson' ? 'lesson' : 'round'}.</small></details>
 </aside>
 </div></main>`
}
