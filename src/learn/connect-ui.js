import { icon as I } from '../icons.js'
import { btn, buttons, e, area, field } from '../ui.js'
import { courseDeck } from './decks.js'
import { courseNetwork } from './course-network.js'
import {
  explanationLimit,
  personalLink,
  copiedCard,
  saveExplanation,
  removeExplanation,
} from './connections.js'

export function explanationControls(node, connections, allowNew) {
  const active = connections[0]
  const own = active?.personal
  return `${allowNew ? `<button type="button" class="link-button add-link" data-draw-link>${I('Waypoints', 16)}Connect ideas</button>` : ''}
 ${
   own
     ? `<div class="my-reason"><div class="row"><strong>Your connection</strong>
 <button type="button" class="edit-link" data-edit-link="${active.other.key}" aria-label="Edit your connection to ${e(active.other.label)}">${I('Pencil', 15)} Edit</button></div>
 <small>${e(node.label)} + ${e(active.other.label)}</small>
 <p tabindex="0">${e(own)}</p></div>`
     : ''
 }`
}
const full = (level, key) => (key.includes('/') ? key : level.id + '/' + key)
const pill = (n) =>
  `<span class="note-pill score-${n.record.last}"><b>${e(n.label)}</b><small>${e(n.owner.level)}</small></span>`

// Picking a bubble and using the select both work with keyboard and touch.
// A form is never opened until two concrete, already tried ideas are known.
export function connectionPicker({ box, db, c, modal, close, finish, edit }) {
  const graph = courseNetwork(db, c)
  const initial = box.querySelector('.bubble[aria-pressed=true]').dataset.concept
  const a = full(c, initial)
  const first = graph.nodes.find((n) => n.key === a)
  if (!first || graph.nodes.length < 2) return
  const clear = () => {
    box.querySelector('.link-pick')?.remove()
  }
  function choose(key) {
    const b = full(c, key)
    const second = graph.nodes.find((n) => n.key === b)
    if (!second || b === a) return
    clear()
    const old = personalLink(db, a, b)
    const deck = courseDeck(db, first.owner)
    const copy = copiedCard(db, a, b)
    const closeWith = (notice) => {
      close()
      finish(a, b, notice)
    }
    const input = area(
      'reason',
      old?.text ?? '',
      'Use your own words or a concrete example…',
      `maxlength="${explanationLimit}" data-initial-focus`,
    )
    function open(value = old?.text ?? '', checked = false) {
      const entry = `<div class="paired-ideas">${pill(first)}${I('Waypoints', 23)}${pill(second)}</div>
     ${field('How do these ideas connect?', input)}
     <p class="explanation-tip">Try explaining what changes, what stays the same or when one idea helps you use the other.</p>
     <details class="link-meaning"><summary>Review both ideas ${I('ChevronDown', 15)}</summary>
       <p><b>${e(first.label)}</b> · ${e(first.meaning)}</p>
       <p><b>${e(second.label)}</b> · ${e(second.meaning)}</p>
     </details>
     ${copy ? `<p class="explanation-tip">A copy is in Library. Changes here leave the card and its review history alone.</p>` : deck ? `<label class="copy-link"><input type="checkbox" name="copy" ${checked ? 'checked' : ''}><span>Save a separate recall card<small>${e(deck.name)}</small></span></label>` : '<p class="explanation-tip">You can save a card here after restoring the course deck.</p>'}
     ${buttons(old ? 'Update connection' : 'Save connection', old ? '<button class="link-button remove-link" type="button" data-unlink>Remove</button>' : btn('close', 'Cancel'))}`
      modal(old ? 'Edit your connection' : 'Connect two ideas', entry, (data) => {
        const result = saveExplanation(db, graph, a, b, data.get('reason') ?? '', data.has('copy'))
        closeWith(
          result.copied
            ? 'Connection and recall card saved'
            : result.updated
              ? 'Connection updated'
              : 'Connection saved',
        )
      })
      const dlg = document.querySelector('#dialog')
      dlg.classList.add('connect-dialog')
      const draft = dlg.querySelector('textarea')
      draft.value = value
      dlg.querySelector('[data-unlink]')?.addEventListener('click', () => {
        const latest = draft.value,
          opted = !!dlg.querySelector('[name=copy]')?.checked
        modal(
          'Remove your connection?',
          `<p>This removes your explanation between ${e(first.label)} and ${e(second.label)}. Any Flit explanation and saved cards stay in place.</p>${buttons('Remove connection', '<button type="button" class="secondary" data-return-edit>Go back</button>')}`,
          () => {
            removeExplanation(db, a, b)
            closeWith('Your connection was removed')
          },
        )
        dlg.querySelector('[data-return-edit]').addEventListener('click', () => open(latest, opted))
      })
    }
    open()
  }
  if (edit) return choose(edit)
  clear()
  const picker = document.createElement('div')
  picker.className = 'link-pick'
  const options = graph.bands
    .map(({ level, nodes }) => {
      const list = nodes.filter((n) => n.key !== a)
      return list.length
        ? `<optgroup label="${level.level}">${list.map((n) => `<option value="${n.key}">${e(n.label)}</option>`).join('')}</optgroup>`
        : ''
    })
    .join('')
  picker.innerHTML = `<div><b>Link ${e(first.label)} to…</b><small>Pick another bubble or choose from the list.</small></div>
 <select aria-label="Second idea"><option value="">Choose an idea</option>${options}</select><button type="button" class="link-button" data-stop-pick>Cancel</button>`
  box.querySelector('.mind-body').before(picker)
  picker.querySelector('select').addEventListener('change', (ev) => {
    if (ev.target.value) choose(ev.target.value)
  })
  picker.querySelector('[data-stop-pick]').addEventListener('click', () => {
    clear()
    box.querySelector('[data-draw-link]').focus()
  })
  picker.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault()
      picker.querySelector('[data-stop-pick]').click()
    }
  })
  picker.pick = choose
  picker.querySelector('select').focus({ preventScroll: true })
  picker.scrollIntoView({ block: 'start' })
}
