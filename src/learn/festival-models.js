import { prediction, collectionOfSets } from './sets.js'
import { many, group, circle, path } from './drawing.js'
import { fraction } from './probability.js'
import { controls, steps, checklist } from './rail-models.js'
import { icon } from '../icons.js'

const result = (text) => `<div class="lab-result" role="status">${text}</div>`
const trialButton = (value, title) =>
  `<button type="button" data-trial data-move="${value}" class="secondary">${icon('RotateCcw', 17)}${title}</button>`
const star = path('M0-10 3-3 10-3 5 2 6 9 0 5 -6 9 -5 2 -10-3 -3-3Z', '#633812')
const moon = path('M4-10A10 10 0 1 0 10 5Q-4 6 4-10', '#fff')
function spinner(model) {
  const n = model.v ?? 3
  const spun = model.results !== undefined,
    draw = Number(model.results || 0)
  const sectors = many(10, (i) =>
    group(
      'rotate(' + i * 36 + ')',
      path('M0 0L-28.429-87.497A92 92 0 0 1 28.429-87.497Z', i < n ? '#ffc661' : '#4366bb') +
        '<path d="M0 0L28.429-87.497" stroke="#fff8e5" stroke-width="2"/>' +
        group('translate(0 -68)', i < n ? star : moon),
    ),
  )
  return `<div class="wheel-lab">
 <svg class="spinner" viewBox="-110 -114 220 220" role="img" aria-label="Wheel with ${n} gold stars and ${10 - n} blue moons">
 ${circle(0, 0, 99, '#252949') + circle(0, 0, 95, '#fff3cc')}
 <g style="--end:${spun ? 1080 - 36 * draw : 0}deg" class="${spun ? 'spun' : ''}">${sectors}</g>
 ${circle(0, 0, 14, '#303861') + circle(0, 0, 8, '#fff1c7')}
 <path d="M-12-111H12L0-82Z" fill="#d5374e" stroke="white" stroke-width="2"/>
 </svg>
 <div class="spin-panel"><span>Chance of gold</span><strong>${n}/10</strong>
 ${trialButton(n, spun ? 'Spin again' : 'Spin')}
 <div class="spin-label ${spun ? 'latest' : ''}" role="status">${spun ? (draw < n ? 'Gold star' : 'Blue moon') : 'Ready to spin'}</div></div>
 </div>${controls(n, 9, 'Gold sectors', 1)}`
}
function tickets(model) {
  const k = model.v ?? 0
  const visible = (i) => [i % 2 === 0, i % 3 === 0, i % 6 === 0, i % 2 === 0 || i % 3 === 0][k]
  const cards = many(
    12,
    (i) =>
      `<span class="${visible(i + 1) ? 'on' : ''}">${i + 1}${visible(i + 1) ? icon('Check', 13) : ''}</span>`,
  )
  const winners = Array.from({ length: 12 }, (_, i) => i + 1).filter(visible)
  return (
    steps(k, 4, ['Even', 'Multiple of 3', 'Both', 'Either']) +
    `<div class="stub-grid" aria-label="Winning tickets ${winners.join(', ')}">${cards}</div>` +
    result(`${winners.length} of 12 win · probability ${fraction(winners.length, 12)}`)
  )
}
function badges(model) {
  const k = model.v ?? 0,
    colors = ['Gold', 'Blue', 'Green'],
    symbols = ['Star', 'Moon']
  const board = many(6, (i) => {
    const color = i % 3,
      symbol = +(i > 2)
    const lit = [true, color === 0, symbol === 0, color === 0 && symbol === 0][k]
    return `<div class="${lit ? 'lit' : ''}"><svg viewBox="-22 -22 44 44" width="46" height="46" aria-hidden="true">${circle(0, 0, 20, ['#ffca63', '#3c66bf', '#137e6d'][color])}${symbol ? path('M5-12A12 12 0 1 0 12 5Q-3 6 5-12', color ? '#fff' : '#633812') : path('M0-12 3-4 12-4 5 2 8 11 0 6 -8 11 -5 2 -12-4 -3-4Z', color ? '#fff' : '#633812')}</svg>
   <span>${colors[color]} ${symbols[symbol].toLowerCase()}</span></div>`
  })
  const total = [6, 2, 3, 1][k]
  return (
    steps(k, 4, ['All pairs', 'Gold', 'Star', 'Gold star']) +
    `<div class="pin-board">${board}</div>` +
    result(`${total} of 6 pairs · probability ${fraction(total, 6)}`)
  )
}
function bag(model) {
  const keep = model.v ?? 0
  const row = (stars, moons) =>
    `<div class="token-row">${many(stars + moons, (i) => `<svg viewBox="-20 -20 40 40" width="37" height="37" aria-label="${i < stars ? 'Star' : 'Moon'}" role="img">${circle(0, 0, 18, i < stars ? '#ffcb69' : '#3f63b3')}${i < stars ? star : moon}</svg>`)}</div>`
  return (
    steps(keep, 2, ['Return the first star', 'Keep it out']) +
    `<div class="two-draws"><div><b>First draw</b>${row(3, 2)}<span>3/5 star</span></div>
 ${icon('ArrowRight', 20)}<div><b>After a star</b>${row(3 - keep, 2)}<span>${3 - keep}/${5 - keep} star</span></div></div>` +
    result(`Two stars · 3/5 × ${3 - keep}/${5 - keep} = ${keep ? '3/10' : '9/25'}`)
  )
}
export function runExperiment(model, random = Math.random) {
  if (model === 'spinner') return String(Math.floor(random() * 10))
  if (model === 'trials') return many(1000, () => (random() < 0.3 ? '1' : '0'))
  throw Error('Unknown experiment')
}
export function trace(sequence, n) {
  let wins = 0
  const points = Array.from({ length: n }, (_, i) => {
    if (sequence[i] === '1') wins++
    const x = 61 + (i / (n - 1)) * 406,
      y = 18 + 155 * (1 - wins / (i + 1))
    return x.toFixed(2) + ',' + y.toFixed(2)
  })
  return { wins, points: points.join(' ') }
}
function trials(model) {
  const k = model.v ?? 0,
    n = [10, 50, 200, 1000][k]
  const series = model.results
  const { wins, points } = series ? trace(series, n) : { wins: 0, points: '' }
  const actual = Number(((100 * wins) / n).toFixed(1))
  return (
    steps(k, 4, ['10 draws', '50', '200', '1,000']) +
    `<svg class="frequency" viewBox="-18 -4 506 220" role="img" aria-label="${series ? `Running gold share after ${n} draws ends at ${actual} percent.` : 'The predicted gold share is 30 percent.'}">
 <g fill="#536181" font-size="15" text-anchor="end">${[0, 30, 50, 100]
   .map((p) => {
     const y = 173 - 1.55 * p
     return `<path d="M61 ${y}H467" stroke="${p === 30 ? '#b5591a' : '#d9deec'}" stroke-dasharray="${p === 30 ? '5 3' : 'none'}" stroke-width="${p === 30 ? 2 : 1}"/><text x="53" y="${y + 5}">${p}%</text>`
   })
   .join('')}
 <text x="69" y="198">1</text><text x="469" y="198">${n}</text><text x="327" y="198">Draws so far</text></g>
 ${series ? `<polyline points="${points}" stroke="#6345d5" stroke-linejoin="round" stroke-width="2.8" fill="none"/>` : '<text x="262" y="69" fill="#535d78" font-size="17" text-anchor="middle">Predict the gold count, then draw</text>'}
 </svg>
 <div class="frequency-labels" role="status"><span>Expected <b>${(n * 3) / 10} · 30%</b></span><span>Observed <b>${series ? `${wins} · ${actual}%` : '—'}</b></span></div>
 ${series ? '' : prediction(model.guess)}
 ${trialButton(k, series ? 'Start a new run' : 'Draw tokens')}
 ${series ? collectionOfSets(series, model.guess) : ''}
 <p class="lab-out">${series ? 'Each point shows the gold share up to that draw. Change the sample size to see more or less of this same run.' : 'Each draw returns the token to the bag. The dashed line shows the chance on every draw.'}</p>`
  )
}
const festivalFinal = (m) =>
  checklist(m, [
    [
      'Define a win',
      'Write down the possible outcomes. Check that each outcome you count has the same chance.',
    ],
    [
      'Choose a method',
      'Count distinct winners, multiply along a path or subtract the chance of missing every time from 1.',
    ],
    [
      'Plan the stock',
      'Multiply plays by prize probability to forecast total demand. Explain how a busy night could exceed the forecast.',
    ],
  ])
export const festivalModels = { spinner, tickets, badges, bag, trials, festivalFinal }
