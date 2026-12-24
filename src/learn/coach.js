import { icon as I } from '../icons.js'
import { $, e } from '../ui.js'
import { check, pretty } from './answers.js'

// Reserve the actual next problem for the learner. Search a bounded set of
// alternatives because some templates repeat, even at adjacent seeds.
export function guidePlan(c, key, seen) {
  const { make } = c.skills[key]
  const next = make(seen)
  const recent = make(seen - 1)
  const gap = next.fields.findLastIndex((f) => f.type !== 'explain')
  const target = (task) => task.checkpoint ?? task.fields[gap]
  const different = (a, b) => pretty(target(a)) !== pretty(target(b))
  let worked = recent.body !== next.body ? recent : null
  let partial
  for (let i = 7; i < 71; i++) {
    const candidate = make(seen + i)
    if (candidate.body === next.body) continue
    if (!worked) {
      worked = candidate
      continue
    }
    if (candidate.body === worked.body) continue
    if (!partial || (different(next, candidate) && !different(next, partial))) partial = candidate
    if (different(next, candidate) && different(worked, candidate)) {
      partial = candidate
      break
    }
  }
  if (gap < 0 || !worked || !partial) throw Error('This idea needs more practice examples.')
  // The first line in this template already names the maximum party size.
  const first = c.id === 'rail-intermediate' && key === 'cap' ? partial.hint : partial.steps[0]
  const field = target(partial)
  const given = partial.checkpoint
    ? []
    : partial.fields.slice(0, gap).filter((f) => f.type !== 'explain')
  return { worked, partial, field, given, first }
}

export function guideButton(key, title, course) {
  return `<button type="button" class="link-button guide-button" data-learn="coach" data-key="${e(key)}" ${course ? 'data-course="' + e(course.id) + '"' : ''} aria-label="Guided practice for ${e(title)}">${I('BookOpen', 16)}Guided practice</button>`
}

const problem = (task) => `<p class="guide-problem">${e(task.body)}</p>`
const result = (field) => `<li><span>${e(field.label)}</span><b>${e(pretty(field))}</b></li>`
function solution(task, includeCheck = false) {
  return `<ol class="guide-lines">${task.steps.map((s) => `<li>${e(s)}</li>`).join('')}</ol>
 <ul class="guide-key">${(includeCheck && task.checkpoint ? [task.checkpoint, ...task.fields] : task.fields).map(result).join('')}</ul>
 ${includeCheck && task.checkpoint?.reason ? `<p class="guide-why">${e(task.checkpoint.reason)}</p>` : ''}
 ${task.why ? `<p class="guide-why">${e(task.why)}</p>` : ''}`
}

function prompt({ partial, field, given, first }) {
  let hint =
    field.type === 'linear'
      ? 'Expression in ' + field.variable
      : field.type === 'word'
        ? 'Your answer'
        : 'Number or fraction'
  return `${problem(partial)}
 <div class="guide-start"><b>Start here</b><p>${e(first)}</p>
 ${given.length ? `<ul class="guide-key">${given.map(result).join('')}</ul>` : ''}</div>
 <label class="guide-blank"><span>${e(field.label)}</span>
 <span class="input-wrap"><input required name="step" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="140" placeholder="${e(hint)}" aria-describedby="error">${field.unit ? ' <span>' + e(field.unit) + '</span>' : ''}</span></label>`
}

// All rehearsal state lives only inside the dialog. Hand off to the same
// practice path as the map, including its unfinished-activity confirmation.
export function openCoach({ c, key, record, modal, close, solo }) {
  const plan = guidePlan(c, key, record.seen)
  const render = (stage, revealed = false) => {
    const study = stage === 0,
      fill = stage === 1
    const task = study ? plan.worked : plan.partial
    const headings = [
      'Follow the solution',
      'Finish one step',
      revealed ? 'Here’s the full solution' : 'That step works',
    ]
    const labels = ['Try a step', 'Check step', 'Try one on my own']
    const notes = [
      'The example and the missing step are ungraded.',
      'Check just the missing step. You can retry or see the solution.',
      'Only the new problem counts on your map. Review dates stay the same.',
    ]
    const steps = ['Study', 'Fill in', 'Try alone']
    modal(
      'Guided practice',
      `<div class="guide">
  <ol class="guide-stages">${steps.map((s, i) => `<li ${i === stage ? 'aria-current="step"' : ''} class="${i < stage ? 'done' : ''}"><span>${i < stage ? I('Check', 15) : i + 1}</span>${s}</li>`).join('')}</ol>
  <small>${e(c.level)} · ${e(c.skills[key].title)}</small>
  <h3 tabindex="-1">${headings[stage]}</h3>
  ${fill ? prompt(plan) : problem(task) + solution(task, !study)}
  <p class="guide-note">${notes[stage]}</p>
  <div class="guide-controls">
   ${stage > 0 ? `<button type="button" data-guide="back" class="link-button">${I('ChevronLeft', 15)}Back</button>` : ''}
   ${fill ? '<button type="button" data-guide="reveal" class="link-button">Show solution</button>' : ''}
   <button type="submit" class="primary">${labels[stage]} ${I('ArrowRight', 17)}</button>
  </div></div>`,
      (data) => {
        if (study) return render(1)
        if (fill) {
          const value = data.get('step')
          const verdict = check(plan.field, value)
          if (!verdict.ok) {
            const input = $('.guide-blank input')
            input.setAttribute('aria-invalid', 'true')
            input.focus()
            input.select()
            const cue = plan.given.length
              ? 'Use the given value to work out the missing step. Check the units as you go.'
              : task.hint
            throw Error(verdict.message || plan.field.help || cue)
          }
          return render(2)
        }
        close()
        solo()
      },
    )
    $('#dialog').classList.add('coach-dialog')
    if (stage > 0) $('[data-guide="back"]').onclick = () => render(stage - 1)
    if (fill) {
      $('[data-guide="reveal"]').onclick = () => render(2, true)
      $('.guide-blank input').oninput = (ev) => {
        ev.target.removeAttribute('aria-invalid')
        $('#error').textContent = ''
      }
    }
    $(fill ? '.guide-blank input' : '.guide h3').focus({ preventScroll: true })
  }
  render(0)
}
