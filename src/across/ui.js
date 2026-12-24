import { e, btn, iconBtn } from '../ui.js'
import { icon as I } from '../icons.js'
import { check, pretty } from '../learn/answers.js'
import { across, draft, numbers } from './links.js'

const statuses = [null, ['Revisit', 'RotateCcw'], ['With help', 'Lightbulb'], ['Independent', 'Check']]
function dot(idea, compact = false) {
  const { address, record, owner, label } = idea
  const [status, icon] = statuses[record.last]
  return `<button type="button" class="link-dot outcome-${record.last}" data-learn="across-map" data-key="${e(address)}"
 title="Open ${e(owner.title)} · ${owner.level} map">
 <span>${e(owner.title)}</span> <strong>${e(label)}${compact ? I('ArrowUpRight', 15) : ''}</strong>
 ${compact ? '' : `<small>${I(icon, 14)}${status}</small>`} <span class="dot-note">${compact ? status + ' · ' : ''}Open ${e(owner.level)} map</span></button>`
}

function pairView(pairs, index) {
  const { story, a, b } = pairs[index]
  const move = (by, icon, title) =>
    iconBtn(
      'across-switch',
      icon,
      title,
      `data-id="${pairs[(index + by + pairs.length) % pairs.length].story.id}"`,
    )
  const controls =
    pairs.length > 1
      ? `<span class="across-pager">${move(-1, 'ChevronLeft', 'Previous connection')}${index + 1} / ${pairs.length}${move(1, 'ChevronRight', 'Next connection')}</span>`
      : ''
  return `<div class="pair-picture">
 ${dot(a)}
 <span class="pair-line">${I('Waypoints', 24)}</span>
 ${dot(b)}
 </div>
 <div class="across-body">
 <div class="across-head"><span>Across courses · ${a.owner.level}</span>${controls}</div>
 <h2 aria-live="polite">${e(story.title)}</h2>
 <p>Use both ideas in one problem, or pick a bubble to open its map.</p>
 ${btn('across-try', 'Try the problem', 'Play', 'primary', `data-id="${story.id}"`)}
 </div>`
}
export function acrossSection(db) {
  const pairs = across(db)
  if (!pairs.length) return ''
  return `<section class="across panel" aria-label="Across courses">${pairView(pairs, 0)}</section>`
}
export function switchPair(db, id) {
  const pairs = across(db)
  const index = pairs.findIndex((p) => p.story.id === id)
  const box = document.querySelector('.across')
  if (index < 0 || !box) return
  const before = box.querySelector('button:focus')?.getAttribute('aria-label')
  box.innerHTML = pairView(pairs, index)
  const buttons = box.querySelectorAll('button')
  if (before)
    Array.from(buttons)
      .find((b) => b.getAttribute('aria-label') === before)
      ?.focus({ preventScroll: true })
}

export function crossLinks(db, address) {
  const list = across(db).filter(({ a, b }) => a.address === address || b.address === address)
  if (!list.length) return ''
  return `<div class="across-map"><h4>Across courses</h4>${list
    .map(({ story, a, b }) => {
      const other = a.address === address ? b : a
      return `<button type="button" class="link-button" data-act="across-try" data-id="${story.id}">
   ${I('Waypoints', 16)}<span>${e(other.label)}<small>${e(other.owner.title)} · ${other.owner.level}</small></span>${I('ArrowRight', 15)}</button>`
    })
    .join('')}</div>`
}

export function openStory({ id, db, dialog, modal, compose }) {
  const pair = across(db).find((p) => p.story.id === id)
  if (!pair) return
  const { story, a, b } = pair
  function ask(z) {
    const task = story.make(z)
    const question = `<p class="across-question">${e(task.body)}</p>`
    const unit =
      task.field.unit === '$' ? ' ($)' : task.field.unit ? '' : ' (fraction, decimal or percent)'
    modal(
      story.title,
      `<div class="story-tip">${I('Waypoints', 17)}Across courses · Practice only</div>
   ${question}
   <label class="field">${e(task.field.label + unit)}<input name="value" data-initial-focus maxlength="140" required autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="across-help"></label>
   <p id="across-help" role="alert"></p>
   <div class="story-actions"><button type="button" class="link-button" data-across-solution>Show solution</button>
   <button class="primary" type="submit">Check answer ${I('ArrowRight', 17)}</button></div>
   <small>Trying this problem leaves both maps and your review dates unchanged.</small>`,
      (data) => {
        const value = data.get('value')
        const result = check(task.field, value)
        if (result.ok) return reveal(true)
        const hint = dialog.querySelector('#across-help')
        hint.textContent = result.message || story.hint
        const input = dialog.querySelector('[name=value]')
        input.setAttribute('aria-invalid', 'true')
        input.focus()
        input.select()
      },
    )
    dialog.classList.add('across-dialog')
    dialog.querySelector('input').oninput = (event) => {
      event.target.removeAttribute('aria-invalid')
      dialog.querySelector('#across-help').textContent = ''
    }
    dialog.querySelector('[data-across-solution]').onclick = () => reveal(false)
    function reveal(correct) {
      const copy = draft(db, pair, task)
      modal(
        story.title,
        `<div class="story-result${correct ? '' : ' shown'}" tabindex="-1" data-initial-focus>
    <strong>${I(correct ? 'CheckCircle2' : 'Lightbulb', 19)}${correct ? 'Correct' : 'Solution'} · ${e(pretty(task.field))}</strong>
    ${question}
    <ol>${task.steps.map((step) => `<li>${e(step)}</li>`).join('')}</ol></div>
    <div class="story-link"><h3>How the ideas fit</h3><p>${e(story.link)}</p>
    <div>${dot(a, true)}${I('Waypoints', 18)}${dot(b, true)}</div></div>
    <div class="story-actions">
    ${copy ? `<button type="button" class="secondary" data-across-draft>${I('Plus', 17)}Make a card</button>` : '<small>Matching question in Library</small>'}
    <button type="button" class="primary" data-across-again>${I('RefreshCw', 16)}New numbers</button>
    </div>`,
      )
      dialog.classList.add('across-dialog')
      if (copy) dialog.querySelector('[data-across-draft]').onclick = () => compose(copy)
      dialog.querySelector('[data-across-again]').onclick = () => ask((z + 1) % 6)
    }
  }
  ask(numbers(pair))
}
