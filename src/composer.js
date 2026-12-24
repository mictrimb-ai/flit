import { $, e, btn, count, iconBtn, line, area, field, buttons } from './ui.js'
import { maskPrompt } from './image-text.js'
import { uid } from './engine.js'
import { blanks, noteRows } from './notes.js'
import { renderBlanks, maskStyle, builtInImage, plantNote } from './diagrams.js'

function clozeEditor(form) {
  const text = form.elements.text,
    together = form.elements.together
  const preview = $('#cloze-preview')
  function indices() {
    return [
      ...new Set(
        blanks(text.value)
          .filter((b) => b.key)
          .map((b) => +b.key),
      ),
    ]
  }
  function wrap(same = false) {
    const start = text.selectionStart,
      end = text.selectionEnd
    const ids = indices()
    const n = same && ids.length ? ids.at(-1) : 1 + Math.max(0, ...ids)
    const token = '{{c' + n + '::'
    const chosen = text.value.slice(start, end)
    text.setRangeText(token + chosen + '}}', start, end, 'end')
    text.focus()
    text.setSelectionRange(start + token.length, end + token.length)
    update()
  }
  function update() {
    const ids = indices()
    $('#hide-same').disabled = !ids.length
    together.disabled = ids.length < 2
    const n = { text: text.value, together: together.checked, type: 'cloze', note: '' }
    try {
      const rows = noteRows(n)
      preview.innerHTML = `<small>Preview · ${count(rows.length)}</small>${rows.map((r) => `<div class="gap-preview"><span>${r.member === 'all' ? 'All' : 'C' + r.member}</span><p>${renderBlanks(n, r.member, false)}</p></div>`).join('')}`
    } catch {
      preview.innerHTML =
        'Select a phrase and hide it. Use the same number for blanks you want to recall together.'
    }
  }
  text.addEventListener('input', update)
  together.addEventListener('change', update)
  $('#hide').onclick = () => wrap()
  $('#hide-same').onclick = () => wrap(true)
  $('#sample-cloze').onclick = () => {
    if (text.value.trim() && !confirm('Replace this text with the example?')) return
    text.value =
      'On a graph of total fare against rides, the {{c1::slope::graph feature}} is the price per ride. The {{c2::vertical intercept::graph feature}} is the starting fee.'
    together.checked = true
    update()
  }
  text.addEventListener('keydown', (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.shiftKey && ev.key.toLowerCase() === 'c') {
      ev.preventDefault()
      wrap()
    }
  })
  update()
}
const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
function box(x, y, w = 0.21, h = 0.105) {
  return { key: uid(), x: clamp(x, 0, 1 - w), y: clamp(y, 0, 1 - h), w, h, label: '', hint: '' }
}
async function processFile(file) {
  if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type))
    throw Error('Choose a PNG, JPEG or WebP image.')
  if (file.size > 15 * 1024 * 1024) throw Error('Choose an image smaller than 15 MB.')
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const { naturalWidth: w, naturalHeight: h } = img
    if (!w || !h || w > h * 8 || h > w * 8)
      throw Error('Use a less elongated image or crop the relevant portion first.')
    const scale = Math.min(1, 1800 / Math.max(w, h))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/webp', 0.94)
    if (data.length > 6 * 1024 * 1024)
      throw Error('Choose a smaller image or crop to the area you are studying.')
    return data
  } finally {
    URL.revokeObjectURL(url)
  }
}

function imageEditor(form, n, source) {
  const canvas = $('#mask-editor'),
    boxes = $('#boxes'),
    list = $('#mask-list')
  let selected = 0,
    masks = structuredClone(n?.masks || []),
    sample = n?.sample || '',
    busy = false
  const prompt = form.elements.prompt
  const bar = $('#mask-bar'),
    status = $('#image-status')
  function paint() {
    boxes.innerHTML = masks
      .map(
        (m, i) =>
          `<button type="button" class="mask-edit ${selected === i ? 'selected' : ''}" style="${maskStyle(m)}" data-index="${i}" aria-label="Move box ${i + 1}" aria-pressed="${i === selected}"><span>${i + 1}</span><i aria-hidden="true"></i></button>`,
      )
      .join('')
  }
  function selectMask(i) {
    selected = i
    list.querySelectorAll('.mask-input').forEach((el, j) => el.classList.toggle('on', j === i))
    Array.from(boxes.children).forEach((el, j) => {
      el.classList.toggle('selected', j === i)
      el.setAttribute('aria-pressed', j === i)
    })
  }
  function refresh() {
    const loaded = !!(source || sample)
    $('#drop-image').hidden = loaded
    bar.hidden = !loaded
    if (!loaded) return
    const image = sample ? builtInImage(sample) : source
    if (canvas.querySelector('img').getAttribute('src') !== image)
      canvas.querySelector('img').src = image
    $('#box-count').textContent = masks.length + (masks.length === 1 ? ' box' : ' boxes')
    $('#add-box').disabled = masks.length >= 50
    list.innerHTML = masks
      .map(
        (m, i) => `<div class="mask-input" data-i="${i}"><span>${i + 1}</span>
  <input placeholder="Hidden answer" aria-label="Answer ${i + 1}" required value="${e(m.label)}" data-key="label">
  <input placeholder="Optional hint" aria-label="Hint ${i + 1}" value="${e(m.hint)}" data-key="hint">
  <button type="button" class="icon" data-remove="${i}" aria-label="Remove box ${i + 1}" title="Remove box">×</button>
  <details><summary>Text version and explanation</summary>
  <label>Text version · optional<textarea rows="2" maxlength="2000" data-key="textPrompt" aria-label="Text version ${i + 1}" placeholder="Describe the question without giving away the answer…">${e(maskPrompt(sample, m))}</textarea></label>
  <label>Why this answer?<textarea rows="2" placeholder="Optional explanation for this answer" aria-label="Explanation ${i + 1}" data-key="explanation">${e(m.explanation)}</textarea></label></details></div>`,
      )
      .join('')
    paint()
    selectMask(selected)
  }
  function loadExample() {
    const ex = plantNote()
    sample = ex.sample
    source = ''
    masks = ex.masks
    prompt.value = ex.prompt
    form.elements.hideAll.checked = true
    selected = 0
    refresh()
  }
  async function load(file) {
    if (busy || !file) return
    status.textContent = 'Preparing your image…'
    busy = true
    try {
      const data = await processFile(file)
      if (!form.isConnected) return
      source = data
      sample = ''
      masks = []
      selected = 0
      status.textContent = ''
      refresh()
    } catch (error) {
      status.textContent =
        error.name === 'EncodingError'
          ? 'That image could not be opened. Try a PNG or JPEG.'
          : error.message
    } finally {
      busy = false
      form.elements.photo.value = ''
    }
  }
  const drop = $('#drop-image')
  form.elements.photo.addEventListener('change', (ev) => load(ev.target.files[0]))
  drop.ondragover = (ev) => {
    ev.preventDefault()
    drop.classList.add('over')
  }
  drop.ondragleave = () => drop.classList.remove('over')
  drop.ondrop = (ev) => {
    ev.preventDefault()
    drop.classList.remove('over')
    load(ev.dataTransfer.files[0])
  }
  form.addEventListener('paste', (ev) => {
    if (!drop.hidden && !drop.closest('fieldset').disabled && ev.clipboardData.files.length) {
      ev.preventDefault()
      load(ev.clipboardData.files[0])
    }
  })
  $('#sample-image').onclick = loadExample
  $('#clear-image').onclick = () => {
    if (masks.length && !confirm('Clear this image and its boxes from the draft?')) return
    sample = ''
    source = ''
    masks = []
    status.textContent = ''
    prompt.value = 'What belongs in the highlighted area?'
    refresh()
  }
  $('#add-box').onclick = () => {
    if (masks.length >= 50) return
    masks.push(box(0.38, (0.18 + masks.length * 0.14) % 0.88))
    selected = masks.length - 1
    refresh()
    boxes.children[selected].focus()
  }
  list.addEventListener('input', (ev) => {
    const i = Number(ev.target.closest('.mask-input').dataset.i)
    masks[i][ev.target.dataset.key] = ev.target.value
  })
  list.addEventListener('focusin', (ev) => selectMask(+ev.target.closest('.mask-input').dataset.i))
  list.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-remove]')
    if (!el) return
    masks.splice(+el.dataset.remove, 1)
    selected = Math.max(0, Math.min(selected, masks.length - 1))
    refresh()
  })
  boxes.addEventListener('keydown', (ev) => {
    const i = +ev.target.dataset.index,
      m = masks[i]
    if (!m) return
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]
    if (!delta) return
    ev.preventDefault()
    const dx = delta[0] * 0.01,
      dy = delta[1] * 0.01
    if (ev.shiftKey) {
      m.w = clamp(m.w + dx, 0.02, 1 - m.x)
      m.h = clamp(m.h + dy, 0.02, 1 - m.y)
    } else {
      m.x = clamp(m.x + dx, 0, 1 - m.w)
      m.y = clamp(m.y + dy, 0, 1 - m.h)
    }
    ev.target.style.cssText = maskStyle(m)
  })
  boxes.addEventListener('focusin', (ev) => selectMask(+ev.target.closest('button').dataset.index))
  let drag
  const point = (ev) => {
    const b = canvas.getBoundingClientRect()
    return { x: clamp((ev.clientX - b.left) / b.width), y: clamp((ev.clientY - b.top) / b.height) }
  }
  canvas.onpointerdown = (ev) => {
    if (ev.button !== 0 || drag) return
    const target = ev.target.closest('[data-index]')
    if (!target && masks.length >= 50) return
    ev.preventDefault()
    const start = point(ev)
    if (target) selectMask(+target.dataset.index)
    else {
      selected = masks.length
      masks.push(box(start.x, start.y, 0.02, 0.02))
    }
    drag = {
      mode: target ? (ev.target.matches('i') ? 'resize' : 'move') : 'draw',
      start,
      id: ev.pointerId,
      old: { ...masks[selected] },
    }
    canvas.setPointerCapture(ev.pointerId)
    paint()
  }
  canvas.onpointermove = (ev) => {
    if (!drag || ev.pointerId !== drag.id) return
    const { start, old, mode } = drag,
      p = point(ev)
    const dx = p.x - start.x,
      dy = p.y - start.y,
      m = masks[selected]
    if (mode === 'move') {
      m.x = clamp(old.x + dx, 0, 1 - m.w)
      m.y = clamp(old.y + dy, 0, 1 - m.h)
    } else if (mode === 'resize') {
      m.w = clamp(old.w + dx, 0.02, 1 - old.x)
      m.h = clamp(old.h + dy, 0.02, 1 - old.y)
    } else {
      m.x = Math.min(start.x, p.x)
      m.y = Math.min(start.y, p.y)
      m.w = Math.abs(dx)
      m.h = Math.abs(dy)
    }
    boxes.children[selected].style.cssText = maskStyle(m)
  }
  canvas.onpointerup = (ev) => {
    if (!drag || ev.pointerId !== drag.id) return
    const { mode, start } = drag,
      m = masks[selected]
    if (mode === 'draw' && (m.w < 0.02 || m.h < 0.02))
      masks[selected] = box(start.x - 0.105, start.y - 0.0525)
    drag = null
    refresh()
    if (mode === 'draw') list.children[selected].querySelector('input').focus({ preventScroll: true })
  }
  canvas.onpointercancel = () => {
    if (!drag) return
    if (drag.mode === 'draw') masks.pop()
    else masks[selected] = drag.old
    drag = null
    selected = Math.max(0, masks.length - 1)
    refresh()
  }
  refresh()
  return () => {
    if (busy) throw Error('Wait for your image to finish loading.')
    return {
      source,
      note: {
        type: 'image',
        sample,
        masks,
        hideAll: form.elements.hideAll.checked,
        prompt: prompt.value.trim(),
        note: form.elements.imageExtra.value.trim(),
      },
    }
  }
}

const options = [
  ['basic', 'Basic', 'Layers2'],
  ['cloze', 'Cloze', 'TextCursorInput'],
  ['image', 'Image occlusion', 'Scan'],
]
const prompt = 'What belongs in the highlighted area?'
export function composerFields(c, n, deckSelect) {
  const mode = n?.type || 'basic',
    extra = n?.note || c?.note || ''
  const tabs = options
    .map(([key, title, icon]) =>
      btn('select-type', title, icon, '', `data-kind="${key}" aria-pressed="${mode === key}"`),
    )
    .join('')
  return `${c ? '' : `<div class="switch form-switch">${tabs}</div>`}
 ${deckSelect}
 <fieldset data-form="basic">
 ${field('Question', area('q', c?.q, 'Ask one clear question…', 'required'))}
 ${field('Answer', area('a', c?.a, 'What do you want to recall?', 'required'))}
 <details ${c && (c.h || c.note) ? 'open' : ''}><summary>Hint &amp; explanation</summary>
 ${field('Hint', line('h', c?.h, 'placeholder="A clue without the answer"'))}
 ${field('Explanation', area('note', extra, 'Why is the answer true?'))}</details>
 ${c?.art ? '<label class="check"><input type="checkbox" name="art" checked> Keep illustration</label>' : ''}
 </fieldset>
 <fieldset data-form="cloze">
 <div class="row"><label for="cloze-text">Text with blanks</label>
 ${btn('sample', 'Use example', null, 'inline-link', 'id="sample-cloze"')}</div>
 <textarea required id="cloze-text" name="text" rows="3" placeholder="The capital of Spain is {{c1::Madrid}}.">${e(n?.text)}</textarea>
 <div class="tool-row">${btn('wrap', 'Hide selection', 'TextCursorInput', 'secondary', 'id="hide"') + btn('same', 'Same group', 'Layers2', 'secondary', 'id="hide-same"')}</div>
 <label class="check"><input type="checkbox" name="together" ${n?.together ? 'checked' : ''}> Also test all blanks together</label>
 <div id="cloze-preview" aria-live="polite"></div>
 <details><summary>Clues &amp; shortcuts</summary><p>Use {{c1::Madrid::city}} to show “city” where the answer belongs. Ctrl or ⌘ + Shift + C hides your selection. Use c2, c3 and so on for new groups.</p></details>
 ${field('Explanation', area('clozeExtra', extra, 'Connect the missing pieces…'))}
 </fieldset>
 <fieldset data-form="image">
 <div id="drop-image">
 <label class="dropzone"><span>Drop or paste a picture</span>
 <small>PNG, JPEG or WebP · Up to 15 MB · Saved locally</small>
 <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" aria-label="Choose picture"></label>
 ${btn('sample', 'Try a plant cell diagram', 'Leaf', 'textbtn', 'id="sample-image"')}</div>
 <small id="image-status" role="status"></small>
 <div id="mask-bar" hidden>
 <div class="row"><small>Draw boxes over the answers. Drag to adjust.</small>${btn('clear', 'Change image', null, 'inline-link', 'id="clear-image"')}</div>
 <div id="mask-editor"><img alt="Your diagram" draggable="false"><div id="boxes"></div></div>
 <div class="row"><b id="box-count"></b>${btn('box', 'Add box', 'Plus', 'inline-link', 'id="add-box"')}</div>
 <div id="mask-list"></div>
 <details><summary>Keyboard controls</summary><p>Add a box or focus a numbered box. Use the arrow keys to move it. Hold Shift while pressing an arrow key to resize it.</p></details>
 <label class="check"><input type="checkbox" name="hideAll" ${(n?.hideAll ?? true) ? 'checked' : ''}> Keep other boxes covered during review</label>
 ${field('Question', line('prompt', n?.prompt || prompt, 'required'))}
 ${field('Explanation', area('imageExtra', extra, 'Add context for all the labels…'))}
 </div>
 </fieldset>
 ${!c ? '<label class="check"><input type="checkbox" name="again"> Add another after saving</label>' : ''}
 ${buttons(c ? 'Save changes' : 'Save card', c ? btn('delete', n ? 'Delete note' : 'Delete', 'Trash2', 'dangerbtn', `data-id="${c.id}"`) : btn('import', 'Import', 'Upload', 'textbtn'))}`
}
export function activateComposer(dialog, c, n, source, initial) {
  const form = dialog.querySelector('form')
  let type = n?.type || initial
  clozeEditor(form)
  const imageValue = imageEditor(form, n?.type === 'image' ? n : null, source)
  function switchTo(key) {
    type = key
    dialog.className = 'editor-' + key
    form
      .querySelectorAll('[data-kind]')
      .forEach((button) => button.setAttribute('aria-pressed', button.dataset.kind === key))
    form.querySelectorAll('[data-form]').forEach((fieldset) => {
      fieldset.disabled = fieldset.hidden = fieldset.dataset.form !== key
    })
    if (!c)
      form.querySelector('[type=submit]').textContent = key === 'basic' ? 'Save card' : 'Save cards'
    if (key !== 'image' && window.innerWidth > 670) {
      const el = form.querySelector('fieldset:enabled textarea')
      el.focus({ preventScroll: true })
    }
  }
  switchTo(type)
  form
    .querySelectorAll('[data-kind]')
    .forEach((button) => (button.onclick = () => switchTo(button.dataset.kind)))
  return (f) => {
    if (type === 'basic')
      return {
        type,
        q: f.get('q').trim(),
        a: f.get('a').trim(),
        note: f.get('note').trim(),
        h: f.get('h').trim(),
      }
    if (type === 'image') return { type, ...imageValue() }
    return {
      type,
      note: {
        type,
        text: f.get('text').trim(),
        together: !!f.get('together'),
        note: f.get('clozeExtra').trim(),
      },
    }
  }
}
