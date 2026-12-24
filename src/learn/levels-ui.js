import { icon as I } from '../icons.js'
import { e } from '../ui.js'
import { levelsFor } from './catalog.js'
import { milestones, unlocked } from './advancement.js'
import { pretty } from './answers.js'

const move = (c, copy) =>
  `<button type="button" class="link-button" data-learn="level" data-key="${c.id}">${copy}${I('ArrowRight', 16)}</button>`
function requirements(db, c) {
  const m = milestones(db, c)
  return `<span><b>${m.completed} / ${m.total}</b> lessons</span><span><b>${m.independent} / ${m.required}</b> skills solved independently</span>`
}
export function levelPath(db, c, report = false) {
  const levels = levelsFor(c)
  const m = milestones(db, c)
  const next = levels[levels.indexOf(c) + 1]
  const ready = next && m.met
  const practice = m.completed === m.total && !m.met && next
  if (report && (!next || m.completed < m.total)) return ''
  const options = levels
    .map((l, i) => {
      const available = unlocked(db, l)
      const selected = l === c
      const checked = milestones(db, l).met
      const hint = available
        ? selected
          ? 'Current level'
          : checked
            ? 'Passed'
            : 'Available'
        : 'Locked · preview'
      return `<button type="button" class="level-tab ${available ? 'open' : 'locked'}" aria-pressed="${selected}" data-learn="level" data-key="${l.id}" ${selected ? 'disabled' : ''}>
  <span class="step-badge">${available ? (checked ? I('Check', 17) : i + 1) : I('LockKeyhole', 15)}</span><span><b>${l.level}</b><small>${hint}</small></span></button>`
    })
    .join('')
  const status = ready
    ? `<b>${I('Trophy', 18)} ${next.level} unlocked</b>${move(next, 'Explore ' + next.level)}`
    : next
      ? `<strong>Unlock ${next.level}</strong><div class="target-stats">${requirements(db, c)}</div>
 ${practice ? `<button class="link-button" data-learn="single" data-key="${m.remaining[0]}">Practice toward unlock ${I('ArrowRight', 15)}</button>` : ''}`
      : `<b>${I('Trophy', 18)} All levels open</b><span>${m.completed} / ${m.total} lessons · ${m.independent} / ${Object.keys(c.skills).length} skills solved independently</span>`
  return `<section aria-label="Course levels" class="level-path ${report ? 'result-path' : 'panel'}">${report ? '' : `<div class="level-tabs">${options}</div>`}<div class="level-target ${ready ? 'ready' : ''}">${status}</div></section>`
}
export function lockedPreview(db, target) {
  const prev = target.previous
  const prerequisite = levelsFor(target).find((c) => !milestones(db, c).met)
  return `<div class="locked-preview"><p>${e(target.description)}</p>
 <ol>${target.lessons.map((l) => `<li>${e(l.title)}</li>`).join('')}</ol>
 <h3>First, finish ${prev.level}</h3>
 <div class="target-stats">${requirements(db, prev)}</div>
 <p>Get the required number of different skills right on a first attempt without a hint or a reveal. Fresh practice counts. A later miss won’t take a level away.</p>
 ${move(prerequisite, 'Go to ' + prerequisite.level)}</div>`
}
export function workshop(lesson, r) {
  const step = r.model.v ?? 0
  const task = lesson.example
  const solution = task.fields.map((f) => `<span>${e(f.label)} <b>${e(pretty(f))}</b></span>`).join('')
  const labels = ['Predict', 'Set up', 'Solve', 'Check']
  return `<div class="worked"><div class="worked-top">${I('BookOpen', 17)} Worked example</div>
 <p>${e(task.body)}</p>
 <div class="example-tabs">${labels.map((label, i) => `<button type="button" data-move="${i}" aria-pressed="${step === i}">${label}</button>`).join('')}</div>
 <div class="worked-part" aria-live="polite">
 ${step === 0 ? `<p>${e(task.hint)}</p>` : `<p>${e(task.steps[0])}</p>`}
 ${step >= 2 ? `<p>${e(task.steps[1])}</p><div class="worked-answer">${solution}</div>` : ''}
 ${step === 3 ? `<p class="worked-check">${e(task.why)}</p>` : ''}
 </div><button class="link-button" data-move="${(step + 1) % 4}">${['Reveal setup', 'Reveal solution', 'Check reasoning', 'Hide steps'][step]} ${I(step === 3 ? 'RotateCcw' : 'ArrowRight', 15)}</button></div>`
}
