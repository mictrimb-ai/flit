import { icon as I } from '../icons.js'
import { money } from './answers.js'
export const controls = (n, range = 10, label = 'Rides', min = 0) => `<div class="lab-controls">
<button type="button" class="icon" data-move="${n - 1}" aria-label="Decrease ${label.toLowerCase()}" ${n <= min ? 'disabled' : ''}>${I('Minus')}</button>
<label>${label} <output>${n}</output><input aria-label="${label}" type="range" min="${min}" max="${range}" value="${n}" data-model-input></label>
<button type="button" class="icon" data-move="${n + 1}" aria-label="Increase ${label.toLowerCase()}" ${n >= range ? 'disabled' : ''}>${I('Plus')}</button></div>`
export const steps = (n, num, labels = []) =>
  `<div class="lab-switch">${Array.from({ length: num }, (_, i) => `<button type="button" aria-pressed="${i === n}" data-move="${i}">${labels[i] ?? 'Step ' + (i + 1)}</button>`).join('')}</div>`
export const explanation = (title, text) =>
  `<div class="lab-key"><b>${I('Lightbulb', 18)}${title}</b><p>${text}</p></div>`
const ticket = (name, b, m, n) => `<div class="ticket ${name.toLowerCase()}">
<div>${I('Ticket', 22)} ${name}</div>
<strong>${money(b + n * m)}</strong><p>${money(b)} + ${n} × ${money(m)}</p></div>`
function fares(model) {
  const n = model.v ?? 2,
    a = 3 + 4 * n,
    b = 15 + 2 * n
  return `<div class="tickets">${ticket('Green', 3, 4, n)}${ticket('Blue', 15, 2, n)}</div>
 ${controls(n, 12)}
 <div class="lab-result">${a === b ? 'It’s a tie at $27.' : `${a < b ? 'Green' : 'Blue'} saves ${money(Math.abs(b - a))} at ${n} ${n === 1 ? 'ride' : 'rides'}.`}</div>`
}
function expression(model) {
  const n = model.v ?? 3
  return `<div class="algebra">
 <div class="term fixed"><strong>3</strong><small>start</small></div><b>+</b><div class="term rate"><strong>4</strong><small>per ride</small></div><b>×</b><div class="term variable"><strong>r</strong><small>rides</small></div>
 </div>
 <div class="values"><span>Rides (r)</span><span>Rule</span><span>Total</span>
 ${[Math.max(n, 1) - 1, Math.max(n, 1), Math.max(n, 1) + 1].map((i) => `<b class="${i === n ? 'chosen' : ''}">${i}</b><b class="${i === n ? 'chosen' : ''}">3 + 4 × ${i}</b><b class="${i === n ? 'chosen' : ''}">${money(3 + 4 * i)}</b>`).join('')}</div>
 ${controls(n, 10)}
 <div class="lab-result">${n} ${n === 1 ? 'ride' : 'rides'} → 3 + 4(${n}) = ${3 + 4 * n} dollars</div>`
}
function balance(model) {
  const k = model.v ?? 0
  const [left, op, right, statement] = [
    ['3 + 4r', 'start', '31', 'Both sides are the same bill. One side shows how the price was built.'],
    [
      '3 + 4r − 3',
      '− 3',
      '31 − 3',
      'Remove the $3 fee from both sides. The remaining $28 paid for rides.',
    ],
    ['4r ÷ 4', '÷ 4', '28 ÷ 4', 'Separate $28 into $4 rides. One group of r remains on the left.'],
    [
      '3 + 4(7)',
      'check',
      '31',
      'Seven rides cost $28. The $3 starting fee brings the total back to $31.',
    ],
  ][k]
  return `<div class="balance-scene">
 <div class="weigh"><span>${left}</span><b>=</b><span>${right}</span></div>
 <svg viewBox="0 0 500 82" aria-hidden="true"><path fill="none" stroke="#9996bc" stroke-width="3" d="M75 0L110 34L144 0 M356 0L390 34L425 0"/><path fill="#b6a9fe" d="M247 34 212 80H288L253 34Z"/><rect x="85" y="29" width="330" height="9" rx="4.5" fill="#7360c3"/><circle cx="250" cy="34" r="8" fill="#fff" stroke="#7360c3" stroke-width="4"/></svg>
 <div class="lab-eq">${['3 + 4r = 31', '4r = 28', 'r = 7', '31 = 31'][k]}</div></div>
 ${steps(k, 4, ['Start', 'Subtract 3', 'Divide by 4', 'Check'])}
 <p class="lab-out">${statement}</p>`
}
export function priceGraph({ a = 3, b = 15, m = 4, n = 2, t = 4, dashed = false } = {}) {
  const X = (x) => 54 + 42 * x,
    Y = (y) => 211 - y * 4
  const line = (
    fee,
    rate,
    c,
  ) => `<path d="M54 ${Y(fee)} L474 ${Y(fee + 10 * rate)}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="3.5" ${dashed ? 'stroke-dasharray="5,6"' : ''}/>
 ${Array.from({ length: 11 }, (_, i) => `<circle cx="${X(i)}" cy="${Y(fee + i * rate)}" r="3.4" fill="${c}"/>`).join('')}`
  const A = a + m * t,
    B = b + n * t
  const mark = (y, color, r = 6) =>
    `<circle cx="${X(t)}" cy="${Y(y)}" r="${r}" fill="#fff" stroke="${color}" stroke-width="4"/>`
  const vert = Array.from(
    { length: 11 },
    (_, i) => `<path d="M${X(i)} 11V211"/><text x="${X(i)}" y="233">${i}</text>`,
  ).join('')
  const hori = Array.from(
    { length: 6 },
    (_, i) => `<path d="M54 ${Y(i * 10)}H474"/><text x="29" y="${Y(i * 10) + 5}">$${i * 10}</text>`,
  ).join('')
  return `<svg class="price-graph" viewBox="0 0 500 242" role="img" aria-label="Price by ride count. At ${t} rides, Green costs ${money(A)} and Blue costs ${money(B)}.">
 <g stroke="#dbe2ef" stroke-width="1" fill="#576783" font-size="15" text-anchor="middle">${vert}${hori}</g>
 <path d="M54 10V211H474" stroke="#a6b0c7" stroke-width="1.5" fill="none"/>
 <path d="M${X(t)} 10V211" stroke="#877ee0" stroke-width="2" stroke-dasharray="4 5"/>
 ${line(a, m, '#138365') + line(b, n, '#3272df') + mark(A, '#138365', A === B ? 10 : 6) + mark(B, '#3272df', A === B ? 4 : 6)}
 </svg>
 <div class="legend"><span>Green ${money(A)}</span><span>Blue ${money(B)}</span></div>`
}
function cross(model) {
  const t = model.v ?? 3
  return (
    priceGraph({ t }) +
    controls(t, 10) +
    `<div class="lab-result">${t === 6 ? 'Both lines meet at (6, 27).' : `${t < 6 ? 'Green' : 'Blue'} costs ${money(Math.abs(12 - 2 * t))} less. Can you find the tie?`}</div>`
  )
}
function edges(model) {
  const k = model.v ?? 0
  const d = [
    [
      { a: 3, m: 4, b: 14, n: 2, t: 5 },
      'The lines meet at 5½ rides. Green costs less at five rides, and Blue costs less at six.',
    ],
    [
      { a: 3, m: 3, b: 14, n: 3, t: 5 },
      'The lines never meet. Blue starts $11 higher, and the rates are equal.',
    ],
    [
      { a: 3, m: 3, b: 3, n: 3, t: 5 },
      'Both rules are identical. The lines overlap everywhere. Every ride count is a tie.',
    ],
  ][k]
  const { a, m, b, n } = d[0]
  return (
    steps(k, 3, ['Between rides', 'Equal rates', 'Same rule']) +
    priceGraph({ ...d[0], dashed: true }) +
    `<div class="legend eq-legend"><span>${a} + ${m}r</span><span>${b} + ${n}r</span></div><p class="lab-out">${d[1]}</p>`
  )
}
export function checklist(model, items) {
  const total = items.length
  const n = Math.min(total, model.v ?? 0)
  return `<div class="checkpoints">${items.map(([title, info], i) => `<div class="checkpoint"><span>${i + 1}</span><div><b>${title}</b>${i < n ? `<p>${info}</p>` : ''}</div></div>`).join('')}</div>
 <button type="button" class="secondary" data-move="${n === total ? 0 : n + 1}">${I(n === total ? 'RotateCcw' : 'Eye', 17)}${n === total ? 'Hide explanations' : 'Reveal next step'}</button>`
}
const recap = (m) =>
  checklist(m, [
    ['Express', 'Name the input, its units and the initial amount. Write the two rules.'],
    ['Compare', 'Set the costs equal. Solve or explain why a unique crossing does not exist.'],
    ['Decide', 'Check a real choice on each side and explain which one is cheaper.'],
  ])
export const railModels = { fares, expression, balance, cross, edges, recap }
