import { icon as I } from '../icons.js'
import { e } from '../ui.js'
import { jump } from '../learn/home.js'
import { findCourse, preferred } from '../learn/catalog.js'
import { circle, group, many, path, rect } from '../learn/drawing.js'
import { cherries } from '../learn/market-cover.js'
import { challenges } from './challenges.js'

const dark = '#242451'
function ticket(i, n) {
  const ink = i ? '#086062' : '#513daa',
    color = i ? '#219b8d' : '#7c5df4'
  return group(
    'rotate(-5 80 45)',
    rect(18, 15, 124, 62, ink, 10) +
      rect(18, 11, 124, 62, color, 10) +
      rect(27, 19, 31, 30, 'white', 6) +
      rect(31, 23, 23, 13, ink, 3) +
      circle(35, 43, 2, ink) +
      circle(50, 43, 2, ink) +
      path('M30 55L34 49H39L36 55ZM48 55L45 49H50L54 55Z', 'white') +
      rect(68, 22, 50, 5, '#fffb', 2) +
      rect(68, 32, 28, 4, '#fffb', 2) +
      many(8, (j) => circle(32 + 13.5 * j, 63, 4, j < n ? '#ffdc74' : ink)) +
      many(5, (j) => rect(124, 17 + j * 9, 2, 5, '#fffb', 1)) +
      circle(18, 41, 6, '#fff') +
      circle(142, 41, 6, '#fff'),
  )
}
function juice(i, n) {
  const water = i ? n : 2,
    syrup = i ? 3 : 2,
    height = (water + syrup) * 5
  return group(
    'translate(60 10)',
    rect(-4, 4, 49, 68, '#512b5f', 7) +
      rect(-1, 6, 43, 63, '#fff', 4) +
      rect(1, 67 - height, 39, water * 5, '#83d5fa', 1) +
      rect(1, 67 - syrup * 5, 39, 5 * syrup, '#f24765', 1) +
      many(water + syrup - 1, (j) => rect(1, 61.5 - j * 5, 39, 1, '#fffb')) +
      rect(-7, 1, 55, 5, '#512b5f', 2) +
      cherries(46, 57, 0.87),
  )
}
function wheel(i, n) {
  const total = i ? 4 : 8,
    filled = i ? 2 : n
  const a = (2 * Math.PI) / total
  return group(
    'translate(80 45)',
    circle(0, 0, 40, dark) +
      many(total, (j) =>
        group(
          `rotate(${(j * 360) / total})`,
          `<path d="M0 0 V-37 A37 37 0 0 1 ${37 * Math.sin(a)} ${-37 * Math.cos(a)}Z" fill="${j < filled ? '#ffbf32' : '#7464de'}" stroke="#fff" stroke-width="1.5"/>` +
            (j < filled
              ? group(`rotate(${180 / total})`, path('M0-34L4-27 0-20 -4-27Z', '#955207'))
              : ''),
        ),
      ) +
      circle(0, 0, 7, dark) +
      circle(0, 0, 3, '#fff'),
  )
}
function illustration(challenge, n, show) {
  const { labels, values } = challenge.model(n)
  const draw = { rail: ticket, market: juice, festival: wheel }[challenge.id]
  return labels
    .map(
      (label, i) => `<div class="example-visual">
  <b>${e(challenge.names[i])}</b>
  <svg viewBox="0 0 160 90" aria-hidden="true">${draw(i, n)}</svg>
  <span>${e(label)}</span>${show ? `<strong>${e(values[i])}</strong>` : ''}
 </div>`,
    )
    .join('')
}

export function openSample({ db, modal, dialog }, index = 0) {
  const challenge = challenges[index],
    course = preferred(db, findCourse(challenge.id))
  const start = challenge.start
  const next = () => openSample({ db, modal, dialog }, (index + 1) % challenges.length)
  modal(
    challenge.title,
    `<div class="sample">
   <small class="sample-count">${index + 1} of ${challenges.length} · Just for practice</small>
   <h3 tabindex="-1" data-initial-focus>${e(challenge.question)}</h3>
   <div class="sample-pair">${illustration(challenge, start, false)}</div>
   <div class="sample-answer">
    <div class="sample-choices">${challenge.names.map((name, i) => `<button type="button" class="secondary" data-answer="${i}">${e(name)}</button>`).join('')}</div>
   </div>
   <div class="sample-end">
    <button type="button" class="link-button" data-another>Next challenge${I('ChevronRight', 17)}</button>
    ${jump('choose', e(course.title), 'secondary', 'BookOpen', course.id)}
   </div>
 </div>`,
  )
  dialog.classList.add('sample-dialog')
  const pair = dialog.querySelector('.sample-pair'),
    body = dialog.querySelector('.sample-answer')
  dialog.querySelector('[data-another]').onclick = next
  body.querySelectorAll('[data-answer]').forEach((button) => {
    button.onclick = () => {
      const { answer } = challenge.model(start)
      const right = +button.dataset.answer === answer
      const feedbackTitle =
        I(right ? 'CheckCircle2' : 'Lightbulb', 18) +
        (right ? 'Correct! ' : 'Look again. ') +
        e(challenge.answerText)
      pair.innerHTML = illustration(challenge, start, true)
      body.innerHTML = `<div class="sample-feedback${right ? ' correct' : ''}" tabindex="-1">
      <strong>${feedbackTitle}</strong>
      <p>${e(challenge.why)}</p>
     </div>
     <div class="sample-control">
       <label for="sample-slider">${e(challenge.knob)}<span aria-hidden="true">${start}</span></label>
       <input type="range" min="1" max="${challenge.max}" value="${start}" id="sample-slider">
       <p role="status">${e(challenge.model(start).result)}</p>
     </div>`
      const slider = body.querySelector('input'),
        feedback = body.querySelector('.sample-feedback')
      feedback.focus({ preventScroll: true })
      slider.oninput = () => {
        const n = slider.valueAsNumber
        pair.innerHTML = illustration(challenge, n, true)
        const changed = n !== start
        dialog.querySelector('.sample h3').textContent = changed
          ? challenge.change(n)
          : challenge.question
        feedback.classList.toggle('changed', changed)
        feedback.querySelector('strong').innerHTML = changed
          ? I('Lightbulb', 18) + 'The original comparison'
          : feedbackTitle
        body.querySelector('label span').textContent = n
        body.querySelector('[role=status]').textContent = challenge.model(n).result
      }
      slider.scrollIntoView({ block: 'nearest' })
    }
  })
}
