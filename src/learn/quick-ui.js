import { e, count, btn } from '../ui.js'
import { icon as I } from '../icons.js'
import { sessionPlan, readPlan } from './quick.js'
import { trips } from './trip-problems.js'
import { allCourses as catalog } from './catalog.js'

const description = {
  trip: ['Compass', 'Field decision', 'Try a new setting before seeing related cards. Practice only.'],
  skill: ['BrainCircuit', 'Course review', 'One due problem. Answering updates the review date.'],
  card: ['Layers', 'Cards', 'Rate due cards or new prompts you saved from a lesson.'],
}
const groupCount = (rows, kind) => rows.filter((r) => r.kind === kind).length
const names = { trip: 'field decision', skill: 'course review', card: 'card' }
function list(rows) {
  return Object.keys(names)
    .map((k) => (groupCount(rows, k) ? count(groupCount(rows, k), names[k]) : ''))
    .filter(Boolean)
    .join(' · ')
}
function status(s) {
  if (!s.next)
    return s.busy
      ? 'Finish the open activity first'
      : s.unavailable
        ? 'No more available items'
        : 'Session complete'
  return s.saved ? `${s.done} of ${s.rows.length} done` : 'Quick session'
}
function marker(s) {
  const n = s.rows.length
  return `<div class="quick-mark" aria-hidden="true">${s.next ? I('Waypoints', 25) : I(s.busy ? 'Pause' : 'CheckCheck', 24)}</div>
 <div class="quick-copy"><b>${status(s)}</b>
 <span>${!s.saved ? list(s.rows) : s.next ? `Next · ${description[s.next.kind][1]}` : `${s.done} of ${n} completed`}</span></div>`
}
export function quickBanner(db) {
  const s = sessionPlan(db)
  if (!s) return ''
  return `<section class="quick-banner panel" aria-label="Quick session">
 ${marker(s)}<div class="quick-actions">${btn('quick-plan', s.next ? 'View plan' : 'Details', '', 'link-button')}
 ${s.next ? btn('quick-next', s.saved ? 'Continue' : 'Start session', 'ArrowRight', 'primary') : ''}</div></section>`
}
export function quickContinue(db, r) {
  if (!db.quick || r.quick !== db.quick.at) return ''
  const s = { ...readPlan(db, db.quick), saved: true }
  return `<div class="quick-continue"><div><b>Quick session</b><small>${status(s)}${s.next ? ' · ' + description[s.next.kind][1] + ' next' : ''}</small></div>
 ${s.next ? btn('quick-next', 'Continue session', 'ArrowRight', 'primary') : btn('quick-summary', 'See summary', 'CheckCircle2', 'secondary')}</div>`
}
export function quickFinish(db) {
  const s = { ...readPlan(db, db.quick), saved: true }
  return `<article class="panel complete quick-finish">${I('CheckCircle2', 42)}
 <h2>${status(s)}</h2><p>${s.done} of ${s.rows.length} items completed. Your ratings are saved.</p>
 <div class="finish-actions">${s.next ? btn('quick-next', 'Continue session', 'ArrowRight', 'primary') : btn('quick-summary', 'See summary', 'ChartColumn', 'primary')}
 ${btn('quick-close', 'Courses', 'BookOpen')}</div></article>`
}
const statusLabel = {
  ready: 'Ready',
  done: 'Done',
  resume: 'In progress',
  unavailable: 'No longer due or available',
  busy: 'Another activity is open',
}
function itemLabel(db, row) {
  if (row.kind === 'trip') return trips.find((c) => c.id === row.owner).title
  if (row.kind === 'skill') {
    const c = catalog.find((c) => c.id === row.owner)
    return c.title + ' · ' + c.level
  }
  return db.decks.find((d) => d.id === row.owner)?.name || 'Removed deck'
}
export function quickPlanDialog({ db, modal, close, launch, summary = false }) {
  const s = summary && db.quick ? { ...readPlan(db, db.quick), saved: true } : sessionPlan(db)
  if (!s) return
  const title = s.saved
    ? s.next || s.busy
      ? 'Your quick session'
      : 'Session summary'
    : 'Choose your session'
  const content = Object.entries(description)
    .map(([kind, [symbol, label, detail]]) => {
      const rows = s.rows.filter((row) => row.kind === kind)
      if (!rows.length) return ''
      const titles = Array.from(new Set(rows.map((row) => itemLabel(db, row))))
        .map(e)
        .join(', ')
      const states = s.saved
        ? Object.entries(statusLabel)
            .map(([state, caption]) => {
              const n = rows.filter((row) => row.status === state).length
              return n ? (kind === 'card' ? n + ' · ' : '') + caption : ''
            })
            .filter(Boolean)
            .join(' / ')
        : ''
      return `<label class="quick-choice">
 ${s.saved ? I(symbol, 20) : `<input type="checkbox" name="include" value="${kind}" checked>`}
 <span><strong>${kind === 'card' ? count(rows.length) : label}</strong><span>${titles}</span><small>${states || detail}</small></span></label>`
    })
    .join('')
  modal(
    title,
    `<p>${s.saved ? 'Your answers are saved as you go. You can leave and return from Courses.' : 'Choose what to include.' + (s.rows[0].kind === 'trip' && s.rows.length > 1 ? ' A field decision comes first so later prompts can’t give it away.' : '')}</p>
 <div class="quick-options">${content}</div>
 ${s.busy ? '<small>Finish the other activity in its course or field trip to make room for the paused item.</small>' : ''}
 <div class="formfoot">${s.saved && (s.next || s.busy) ? btn('quick-stop', 'End session', '', 'link-button') : btn('close', 'Close')}
 ${s.next ? `<button class="primary" type="submit">${s.saved ? 'Continue session' : 'Start session'}</button>` : btn('quick-close', 'Courses', 'BookOpen', 'primary')}</div>`,
    (form) => {
      if (!s.saved) {
        const include = new Set(form.getAll('include'))
        const items = s.rows.filter((item) => include.has(item.kind)).map(({ status, ...item }) => item)
        if (!items.length) throw Error('Choose at least one activity.')
        db.quick = { at: s.plan.at, items }
      }
      close()
      launch()
    },
  )
}
