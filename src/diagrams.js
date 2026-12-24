import { imageQuestion, textVersion } from './image-text.js'
import { recallImage } from './learn/recall-art.js'
import { e } from './ui.js'
import { blanks } from './notes.js'
import { icon } from './icons.js'

// Label boxes share the 800 × 450 space of the plant cell artwork.
const parts = [
  [
    'cell-wall',
    16,
    85,
    147,
    47,
    'Cell wall',
    'Which layer provides structural support?',
    'Cellulose in this rigid outer layer helps the cell keep its shape under pressure.',
  ],
  [
    'nucleus',
    32,
    293,
    140,
    47,
    'Nucleus',
    'Where is most of the cell’s DNA stored?',
    'The large purple structure contains chromosomes. It regulates which genes are expressed.',
  ],
  [
    'chloroplast',
    595,
    66,
    190,
    47,
    'Chloroplast',
    'Which organelle uses light to make sugars?',
    'Chlorophyll in its internal membranes absorbs light energy for photosynthesis.',
  ],
  [
    'vacuole',
    593,
    278,
    196,
    47,
    'Central vacuole',
    'Which compartment fills most of a mature plant cell?',
    'This water-filled compartment helps maintain pressure against the cell wall.',
  ],
]
export function plantNote() {
  return {
    type: 'image',
    sample: 'cell',
    prompt: 'Name the highlighted part of this plant cell.',
    note: '',
    hideAll: true,
    masks: parts.map(([key, x, y, w, h, label, hint, explanation]) => ({
      key,
      x: x / 800,
      y: y / 450,
      w: w / 800,
      h: h / 450,
      label,
      hint,
      explanation,
    })),
  }
}

function plantSvg() {
  const chloroplast = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
 <ellipse rx="36" ry="18" fill="#40ad69" stroke="#16825c" stroke-width="3"/>
 <g fill="none" stroke="#c5e88c" stroke-width="3" stroke-linecap="round">
 <path d="M-20-6h10m-10 6h10m-10 6h10M-3-6h9m-9 6h9m-9 6h9M13-5h8m-8 5h8m-8 5h8"/></g></g>`
  return `<svg width="800" height="450" viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg">
 <rect width="800" height="450" fill="#f3f8fa" rx="18"/>
 <path d="M266 42Q236 42 222 82L192 240Q180 312 239 354L437 413Q479 425 506 394L597 200Q621 142 555 103L433 47Q409 32 380 34Z" stroke="#448a5c" stroke-width="9" fill="#99cf81"/>
 <path d="M272 58Q246 59 239 92L208 244Q198 304 246 338L440 396Q471 406 490 382L577 194Q596 150 545 120L428 65Q404 50 379 52Z" stroke="#338977" stroke-width="5" fill="#e7f5bb"/>
 <path d="M315 104Q280 108 283 159Q284 182 310 200L365 241Q387 262 380 296Q379 324 423 340Q460 355 477 320L532 193Q543 169 504 145L425 113Q387 97 315 104" fill="#a2deef" stroke="#499cc0" stroke-width="4"/>
 <path d="M304 148Q302 126 331 125L387 125" stroke="#d2f4fe" fill="none" stroke-width="9" stroke-linecap="round"/>
 <circle cx="299" cy="266" r="56" fill="#ae91dc" stroke="#7354ac" stroke-width="4"/>
 <path d="M265 260C279 222 326 227 329 249C337 282 262 280 294 305" stroke="#e3d1ed" fill="none" stroke-width="4"/>
 <circle cx="299" cy="267" r="19" fill="#7956b7"/>
 ${chloroplast(481, 110, 25)}${chloroplast(527, 270, -62)}${chloroplast(393, 355, 17)}${chloroplast(250, 162, -74)}
 <g fill="#f39955" stroke="#cc7840" stroke-width="2"><ellipse cx="340" cy="83" rx="24" ry="8"/><ellipse cx="551" cy="177" rx="9" ry="20"/><ellipse cx="296" cy="334" rx="22" ry="10"/></g>
 <g fill="#97b969">${[
   [277, 95],
   [379, 79],
   [351, 198],
   [366, 283],
   [542, 213],
   [455, 378],
   [230, 254],
   [322, 315],
   [351, 319],
   [385, 328],
 ]
   .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
   .join('')}</g>
 <g fill="none" stroke="#3b4868" stroke-width="2.5" stroke-linecap="round"><path d="M150 108H192L218 134 M150 316H215L280 279 M602 89H553L490 110 M594 301H548L425 240"/></g>
 <g fill="#2c375a">${[
   [218, 134],
   [280, 279],
   [490, 110],
   [425, 240],
 ]
   .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`)
   .join('')}</g>
 ${parts.map(([, x, y, w, h, text]) => `<text x="${x + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" style="font:600 24px system-ui, sans-serif;fill:#202945">${text}</text>`).join('')}
 </svg>`
}

export const sampleImage = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(plantSvg())
export const builtInImage = (sample) => (sample === 'cell' ? sampleImage : recallImage(sample))
export function maskStyle(m) {
  return `left:${m.x * 100}%;top:${m.y * 100}%;width:${m.w * 100}%;height:${m.h * 100}%`
}
export function diagram(db, c, revealed, large = false) {
  const n = db.notes[c.group]
  const source = n.sample ? builtInImage(n.sample) : db.images[c.group]
  const boxes = n.masks
    .map((m, i) => {
      const active = c.member === m.key
      if (!active && !n.hideAll) return ''
      const cls = active ? (revealed ? 'found' : 'target') : 'covered'
      return `<span aria-hidden="true" class="region ${cls}" style="${maskStyle(m)}">${active && !revealed ? '?' : ''}</span>`
    })
    .join('')
  const version = imageQuestion(n, c.member)
  const alt = version
    ? 'Study diagram. A text version is available below.'
    : 'Study diagram with a highlighted area'
  const body = `<span class="image-frame"><img src="${e(source)}" draggable="false" alt="${alt}">${boxes}</span>`
  if (large) return `<div class="big-diagram">${body}</div>${textVersion(version)}`
  return `<button type="button" class="diagram-btn" data-act="zoom" ${version ? 'aria-describedby="diagram-question"' : ''} title="Enlarge diagram" aria-label="Enlarge diagram">${body}<span class="zoom-glyph">${icon('Expand', 16)}</span></button>`
}

export function renderBlanks(note, key, revealed) {
  return blanks(note.text)
    .map((c) => {
      if (!c.key || !(key === 'all' || key === c.key)) return e(c.value)
      return revealed
        ? `<mark class="filled">${e(c.value)}</mark>`
        : `<mark class="gap" aria-label="Missing text">${e(c.hint || '…')}</mark>`
    })
    .join('')
}
