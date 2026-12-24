import { e, count } from '../ui.js'
import { icon } from '../icons.js'
import { skillId } from './state.js'
import { allCourses as catalog } from './catalog.js'

const ids = new Set(catalog.flatMap((c) => Object.keys(c.skills).map((key) => skillId(c, key))))

// Historical logs only have the id. Course and card ratings mean different things.
export function weeklyResults(logs) {
  const course = { total: 0, independent: 0, assisted: 0 },
    cards = { total: 0, recalled: 0 }
  for (const log of logs) {
    if (ids.has(log.id)) {
      course.total++
      if (log.rating === 3) course.independent++
      if (log.rating === 2) course.assisted++
    } else {
      cards.total++
      if (log.rating > 1) cards.recalled++
    }
  }
  return { course, cards }
}

export function evidence(c, t) {
  const keys = c.lessons.flatMap((l) => l.skills)
  const attempted = keys.filter((key) => t.skills[key])
  const independent = attempted.filter((key) => t.skills[key].last === 3)
  const revisit = attempted.filter((key) => t.skills[key].last !== 3)
  const repeated = independent.filter((key) => t.skills[key].repeated)
  return {
    total: keys.length,
    seen: attempted.length,
    independent: independent.length,
    repeated: repeated.length,
    revisit,
  }
}
const tag = (s) =>
  !s
    ? ['Unseen', 'unseen']
    : s.last === 1
      ? ['Revisit', 'miss']
      : s.last === 2
        ? ['With help', 'help']
        : s.repeated
          ? ['After a day', 'again']
          : ['Independent', 'solo']
export function skillDetails(c, t) {
  const { total, seen, independent, repeated } = evidence(c, t)
  if (!seen) return ''
  const steps = c.lessons
    .map((l) => {
      const rows = l.skills
        .map((key) => {
          const s = t.skills[key],
            [label, style] = tag(s)
          return `<li class="skill-entry ${style}"><div><b>${e(c.skills[key].title)}</b><span>${label}${s?.selfCheck ? ' · Explanation self-checked' : ''}</span></div>${s ? `<button type="button" class="skill-practice" aria-label="Practice ${e(c.skills[key].title)}" data-learn="single" data-key="${key}">${icon('Play', 15, true)}</button>` : ''}</li>`
        })
        .join('')
      return `<section><h4>${e(l.title)}</h4><ul>${rows}</ul></section>`
    })
    .join('')
  return `<details class="skill-list"><summary>${icon('ChartColumn', 18)}<span>Skill breakdown<small>${independent} of ${total} independent · ${repeated} after a day</small></span>${icon('ChevronDown', 17)}</summary>
 <p>Each skill shows your latest first attempt, including extra practice. “After a day” means you solved it independently again in a round started at least 24 hours later. A miss or help clears the delayed result for that skill. Your review history stays saved.</p>
 <p>Choose a play button for one practice problem. Your review dates stay the same.</p>${steps}</details>`
}

export function courseSummary(c, t, actions) {
  const { total, independent, repeated, revisit } = evidence(c, t)
  const advice =
    independent === 0
      ? 'Start with one problem. A hint is available if you need it.'
      : revisit.length
        ? `Try “${e(c.skills[revisit[0]].title)}” next.`
        : repeated === total
          ? 'You’ve solved every skill independently on separate days. Keep using the ideas as reviews come due.'
          : 'You solved every skill independently on your latest attempt. Come back for a spaced review.'
  const metric = (value, label) => `<div><b>${value}</b><span>${label}</span></div>`
  return `<section class="course-evidence" aria-label="Whole course">
 <div class="evidence-totals">${metric(independent + ' / ' + total, 'Independent')}${metric(repeated, 'After a day')}${metric(revisit.length, 'To revisit')}</div>
 <p>${advice}</p>${actions}
 <details><summary>How these counts work</summary><p>Across all ${count(c.lessons.length, 'lesson')}, Independent counts skills you last solved on the first try without help. After a day is the subset solved independently again after at least 24 hours. To revisit includes help, misses and deferred problems. You check written explanations yourself.</p></details>
 </section>`
}
