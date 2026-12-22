import { controls, checklist } from './rail-models.js'
import { many, rect, group, path } from './drawing.js'
import { cherries } from './market-cover.js'
import { money } from './answers.js'
const result = (text) => `<div class="lab-result">${text}</div>`
const parts = (m) => {
  const n = m.v ?? 1
  const box = (i) => `<span class="${i < 2 ? 'juice' : 'water'}">${i < 2 ? 'J' : 'W'}</span>`
  return (
    `<div class="measures">${many(n, () => `<div>${many(5, box)}</div>`)}</div>
 <div class="mix-legend"><span>${2 * n} juice</span><span>${3 * n} water</span></div>${controls(n, 6, 'Batches', 1)}` +
    result(`${2 * n} of ${5 * n} measures are juice.`)
  )
}
function scale(m) {
  const n = m.v ?? 4,
    juice = n * 50,
    water = n * 75
  const level = 145 - n * 12
  const jar = group(
    'translate(80 0)',
    '<path d="M-43 25Q-96 18-82 70Q-78 92-51 105" stroke="#808eba" stroke-width="6" fill="none"/>' +
      path('M-52 16H71L52 38V137Q52 151 42 151H-42Q-52 151-52 137Z', '#dfe9fd') +
      rect(-46, level, 92, n * 12, '#f16468', 4) +
      rect(-46, level, 92, 5, '#fbb68d', 2) +
      many(10, (i) => rect(-46, 24 + 12 * i, i % 2 ? 12 : 23, 2.4, '#5d5485', 1)) +
      cherries(17, 100, 1),
  )
  return (
    `<svg class="pitcher" viewBox="0 0 351 166" role="img" aria-label="Pitcher with ${125 * n} millilitres of drink">${jar}
 <g font-size="16" fill="#343c5c"><text x="167" y="39">${juice} mL juice</text><text x="167" y="72">+ ${water} mL water</text>
 <path d="M166 88H340" stroke="#b8bbd4" stroke-width="1.5"/><text x="167" y="119" font-weight="710" font-size="20">${125 * n} mL</text></g></svg>` +
    controls(n, 10, '125 mL servings', 1) +
    result(`${n / 4} × the sample size · 40% juice`)
  )
}
function suppliers(m) {
  const n = m.v ?? 4
  const vendor = (vendor, price, pack) =>
    `<div class="ticket ${pack === 4 ? 'green' : 'blue'}"><div>${vendor}</div><strong>${money(n * price)}</strong><p>${money(price)} each</p></div>`
  return `<div class="tickets">${vendor('Pack of 4', 1.5, 4)}${vendor('Pack of 6', 1.35, 6)}</div>
 ${controls(n, 12, 'Bottles', 1)}
 <p class="lab-out">${n === 12 ? '12 bottles fit both pack sizes exactly.' : n % 4 === 0 ? 'Only packs of four give that exact quantity.' : n % 6 === 0 ? 'Only packs of six give that exact quantity.' : 'Neither supplier can sell this exact quantity in whole packs.'} Prices above assume single bottles are available.</p>`
}
function hundred(m) {
  const p = (m.v ?? 5) * 5
  return `<div class="hundred"><svg viewBox="0 0 150 150" role="img" aria-label="${p} of 100 squares are juice">${many(100, (i) => rect((i % 10) * 15, Math.floor(i / 10) * 15, 13, 13, i < p ? '#c93757' : '#b2d3f9', 2.8))}</svg>
 <div><b>${p}%</b><span>${p} out of 100</span><span>${p * 5} mL juice</span><span>${500 - p * 5} mL water</span></div></div>
 ${controls(p / 5, 20, '25 mL scoops of juice')}
 ${result(`${p * 5} ÷ 500 × 100 = ${p}%`)}`
}
function discount(m) {
  const pct = (m.v ?? 4) * 5,
    sale = (50 * (100 - pct)) / 100,
    after = (sale * (100 + pct)) / 100
  const bar = (label, n, c) =>
    `<div><b>${label}</b><span><i style="width:${n * 2}%;background:${c}"></i></span><b>${money(n)}</b></div>`
  return `<div class="sale-bars">${bar('Start', 50, '#6551d6')}${bar('−' + pct + '%', sale, '#c93757')}${bar('+' + pct + '%', after, '#1b806b')}</div>
 ${controls(pct / 5, 8, 'Steps of 5%')}
 ${result(`${pct}% off, then ${pct}% up`)}
 <p class="lab-out">${money(50 - sale)} off. ${money(after - sale)} back. ${pct ? `That’s ${money(50 - after)} below the original.` : 'The price stays the same.'}</p>`
}
const fair = (m) =>
  checklist(m, [
    [
      'Prepare stock',
      'Find the full volume, then the juice share. Check what you can actually buy in whole bottles.',
    ],
    [
      'Compare promotions',
      'Calculate money collected for each offer. A lower price can bring more revenue if enough extra cups sell.',
    ],
    [
      'Check the label',
      'Identify the volume that represents 100%. Replacing one ingredient holds that volume constant.',
    ],
  ])
export const marketModels = { parts, scale, suppliers, hundred, discount, fair }
