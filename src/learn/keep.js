import { courseDeck } from './decks.js'
import { availableNotes, addLessonCards, suggestions } from './recall.js'
import { icon } from '../icons.js'
import { diagram, renderBlanks } from '../diagrams.js'
import { $, btn, count, e } from '../ui.js'

const types = {
  basic: ['Basic', 'Layers'],
  cloze: ['Cloze', 'TextCursorInput'],
  image: ['Image occlusion', 'Scan'],
}

export function recallPanel(db, c) {
  const notes = availableNotes(db, c)
  if (!notes.length) return ''
  const decks = new Set(notes.filter((n) => n.saved).map((n) => n.saved))
  const n = notes.filter((n) => !n.saved).flatMap((n) => n.rows).length
  const first = [...decks][0]
  return `<section class="panel block review-panel course-recall">
 <div class="row"><h2>Lesson cards</h2>${icon('Layers2', 24)}</div>
 <p>${n ? `${count(n)} available from completed lessons. Pick the ideas you want to remember.` : 'You’ve saved all the cards from your completed lessons.'}</p>
 ${n ? btn('lesson-cards', 'Choose cards', 'Plus') : ''}
 ${decks.size === 1 ? btn('deck', 'Study saved cards', 'Play', n ? 'link-button' : 'secondary', `data-id="${e(first)}"`) : decks.size > 1 ? btn('lesson-cards', 'View saved decks', 'Layers', 'link-button') : ''}
 </section>`
}

function preview({ note, rows }) {
  const image = note.type === 'image'
  return `<details class="keep-details"><summary>Preview ${count(rows.length)} ${icon('ChevronDown', 16)}</summary>
 ${rows
   .map((row) => {
     const front = image
       ? diagram({ notes: { preview: note } }, { group: 'preview', member: row.member }, false, true)
       : note.type === 'cloze'
         ? renderBlanks(note, row.member, false)
         : e(row.q)
     return `<div class="keep-example">${front}
   <details class="keep-answer"><summary>Show answer</summary><b>${e(row.a)}</b><p>${e(row.note)}</p></details></div>`
   })
   .join('')}</details>`
}
function choice(db, entry) {
  const { key, note, saved, rows, reasons } = entry
  const [title, symbol] = types[note.type]
  const titleText = note.type === 'cloze' ? renderBlanks(note, 'all', false) : e(rows[0].q)
  const deck = saved && db.decks.find((d) => d.id === saved)
  return `<div class="keep-choice ${saved ? 'is-saved' : ''}">
 ${reasons ? `<div class="keep-reason">${reasons.map((r) => `<span>${icon(r.rating === 1 ? 'RotateCcw' : 'Lightbulb', 15)}${r.rating === 1 ? 'Revisit' : 'With help'} · ${e(r.title)}</span>`).join('')}</div>` : ''}
 <label><input type="checkbox" name="source" value="${key}" ${saved ? 'disabled' : 'checked'}>
 <span><span class="keep-type">${icon(symbol, 16)} ${title} <span>·</span> ${count(rows.length)}</span>
 <span class="keep-prompt">${titleText}</span></span></label>
 ${saved ? btn('deck', 'Saved in ' + e(deck.name), 'Check', 'link-button kept', `data-id="${e(saved)}"`) : preview(entry)}</div>`
}

export function chooseLessonCards({
  db,
  c,
  lessonId,
  suggested = false,
  modal,
  dialog,
  chooseDeckInput,
  destination,
  onSaved,
}) {
  const entries = suggested ? suggestions(db, c) : availableNotes(db, c, lessonId)
  if (!entries.length) return
  const all = availableNotes(db, c)
  const first = courseDeck(db, c)?.id ?? all.find((item) => item.saved)?.saved
  const base = c.base ? c.title + ' · ' + c.level : c.title
  let name = base
  for (let i = 2; !first && db.decks.some((d) => d.name.toLowerCase() === name.toLowerCase()); i++)
    name = base + ' (' + i + ')'
  const hasNew = entries.some((n) => !n.saved)
  const content = c.lessons
    .map((l) => {
      const items = entries.filter((entry) => entry.lesson === l)
      if (!items.length) return ''
      return `<section><h3>${e(l.title)}</h3>${items.map((entry) => choice(db, entry)).join('')}</section>`
    })
    .join('')
  modal(
    suggested ? 'Suggested cards' : 'Lesson cards',
    `<p>${suggested ? 'These prompts revisit ideas you missed or solved with help. Preview each one and keep only what will help you later.' : hasNew ? 'Keep a few ideas in a deck. Linked cards stay together. You can edit them later in Library.' : 'These ideas are already in your decks. Your edits and review dates are saved.'}</p>
 ${hasNew ? `<div class="row keep-tools"><span id="keep-info" aria-live="polite"></span><button type="button" class="link-button" id="keep-toggle">Clear selection</button></div>` : ''}
 <div class="keep-list" tabindex="0" aria-label="Available lesson cards">${content}</div>
 ${hasNew ? chooseDeckInput(first || '', name) : ''}
 <div class="formfoot">${btn('close', suggested ? 'Skip' : hasNew ? 'Cancel' : 'Close')}${hasNew ? '<button type="submit" class="primary" id="keep-add">Add to deck</button>' : ''}</div>`,
    (data) => {
      if (!hasNew) return
      const target = destination(data)
      const total = addLessonCards(db, c, target, data.getAll('source'))
      if (!total) throw Error('Choose at least one note to add.')
      onSaved(target)
      modal(
        'Cards saved',
        `<p>${count(total)} added to <b>${e(target.name)}</b>. These cards have their own review dates. Your course will still bring back fresh problems.</p>
   <div class="formfoot">${btn('close', 'Back to course')}${btn('deck', 'Study now', 'Play', 'primary', `data-id="${target.id}"`)}</div>`,
      )
    },
  )
  dialog.classList.add('keep-dialog')
  if (!hasNew) return
  const toggle = $('#keep-toggle')
  const boxes = [...dialog.querySelectorAll('[name=source]:enabled')]
  const refresh = () => {
    const keys = new Set(boxes.filter((box) => box.checked).map((box) => box.value))
    const total = entries
      .filter((entry) => keys.has(entry.key))
      .reduce((n, entry) => n + entry.rows.length, 0)
    toggle.textContent = keys.size === boxes.length ? 'Clear selection' : 'Select all'
    $('#keep-info').textContent = count(total) + ' selected'
    $('#keep-add').disabled = !total
    $('#keep-add').textContent = total ? 'Add ' + count(total) : 'Add to deck'
  }
  toggle.onclick = () => {
    const active = !boxes.every((box) => box.checked)
    for (const box of boxes) box.checked = active
    refresh()
  }
  for (const box of boxes) box.onchange = refresh
  refresh()
}
