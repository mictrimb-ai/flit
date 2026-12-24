import { acrossSection } from '../across/ui.js'
import { icon as I } from '../icons.js'
import { e, btn, count } from '../ui.js'
import { family } from '../learn/advancement.js'
import { catalog, preferred } from '../learn/catalog.js'
import { jump, line } from '../learn/home.js'
import { cover } from '../learn/posters.js'
import { quickBanner } from '../learn/quick-ui.js'
import { earned, lessonById, track } from '../learn/state.js'
import { nextStep } from './next.js'
import { world } from './scene.js'

const hooks = {
  rail: 'When does a rail pass pay for itself?',
  market: 'Can you double a recipe and keep the same taste?',
  festival: 'Which fairground game gives you the best odds?',
}
const tryIt = (style = 'link-button') => btn('home-sample', 'Try a challenge', 'Play', style)
const explore = () => btn('explore', 'Explore courses', 'ArrowDown', 'link-button')
const intro = () => `<div class="welcome-copy">
 <h1>See how ideas <em>fit together.</em></h1>
 <p>Learn maths with hands-on stories. Connect ideas on a map and keep them fresh with flashcards.</p>
 <div class="welcome-buttons">${tryIt('primary')}${explore()}</div>
</div>`

function suggestion(step) {
  const { kind, course: c, t, plan, index, next, goal } = step
  const label = c ? (c.trip ? 'Field trip' : c.title + ' · ' + c.level) : ''
  switch (kind) {
    case 'resume': {
      const r = t.run
      const lesson = c.trip ? null : lessonById(c, r.lesson)
      const action = c.trip ? 'Resume trip' : lesson ? 'Resume lesson' : 'Resume practice'
      return [
        label,
        c.trip ? c.title : lesson?.title || (r.kind === 'review' ? 'Course review' : 'Skill practice'),
        r.stage === 'model'
          ? lesson.teaser
          : `Question ${r.pos + 1} of ${r.items.length}. Pick up right where you left off.`,
        jump(c.trip ? 'start-trip' : 'home-resume', action, 'primary', 'ArrowRight', c.id),
        c.trip
          ? jump('trips', 'All field trips', 'link-button', 'Compass')
          : jump('choose', 'Course outline', 'link-button', 'BookOpen', c.id),
      ]
    }
    case 'quick': {
      const parts = ['trip', 'skill', 'card']
        .map((kind, i) => {
          const n = plan.remaining.filter((item) => item.kind === kind).length
          return n ? count(n, ['field decision', 'course problem', 'card'][i]) : ''
        })
        .filter(Boolean)
      return [
        plan.saved ? 'Quick session in progress' : 'Ready for review',
        plan.saved ? 'Finish your session' : 'A little practice',
        parts.join(' · '),
        btn('quick-next', plan.saved ? 'Continue session' : 'Start session', 'Play', 'primary'),
        btn('quick-plan', 'View plan', 'List', 'link-button'),
      ]
    }
    case 'lesson': {
      const lesson = c.lessons[index]
      return [
        label,
        lesson.title,
        `Lesson ${index + 1} of ${c.lessons.length}. ${lesson.teaser}`,
        jump('home-next', 'Start lesson', 'primary', 'ArrowRight', c.id),
        t.run?.stage === 'report'
          ? jump('home-resume', 'Last results', 'link-button', 'ChartColumn', c.id)
          : jump('choose', 'Course outline', 'link-button', 'BookOpen', c.id),
      ]
    }
    case 'practice': {
      const left = goal.required - goal.independent
      return [
        label,
        `Reach ${next.level}`,
        `Solve ${count(left, 'more skill')} without help to unlock the next level.`,
        jump('home-practice', 'Practice one skill', 'primary', 'Play', c.id),
        jump('choose', 'See your progress', 'link-button', 'ArrowRight', c.id),
      ]
    }
    case 'unlock':
      return [
        c.title,
        next.level + ' unlocked',
        next.description,
        jump('choose', 'Explore ' + next.level, 'primary', 'ArrowRight', next.id),
        jump('choose', 'Revisit ' + c.level, 'link-button', 'BookOpen', c.id),
      ]
    case 'deck':
      return [
        'Your flashcards',
        step.deck.name,
        `${count(step.total)} ready to study.`,
        btn('deck', 'Study now', 'Layers', 'primary', `data-id="${e(step.deck.id)}"`),
        btn('nav', 'My library', 'LibraryBig', 'link-button', 'data-to="Library"'),
      ]
    case 'caught-up':
      return [
        'Your flashcards',
        'All caught up',
        'Your cards will return here when they’re due.',
        btn('nav', 'See progress', 'ChartColumn', 'primary', 'data-to="Progress"'),
        explore(),
      ]
    case 'finished':
      return [
        label,
        'Level complete',
        'Test what you’ve learned in a different setting.',
        jump('trips', 'Explore field trips', 'primary', 'Compass'),
        jump('choose', 'Course outline', 'link-button', 'BookOpen', c.id),
      ]
  }
}
function returning(step) {
  const [label, title, description, action, secondary] = suggestion(step)
  return `<div class="welcome-copy">
   <span class="welcome-label">${I('Route', 17)}${e(label)}</span>
   <h1>${e(title)}</h1><p>${e(description)}</p>
   <div class="welcome-buttons">${action}${secondary}</div>
  </div>`
}
function homeCourse(db, base) {
  const c = preferred(db, base),
    t = track(db, c),
    n = earned(t, c)
  const progress = n || t.run
  const context = progress
    ? `${n} of ${c.lessons.length} lessons complete`
    : `${count(c.lessons.length, 'lesson')}`
  return `<button type="button" data-learn="choose" data-key="${c.id}" class="home-course panel course-${base.id}">
 <span class="tile-art">${cover(family(c))}</span>
 <span class="home-subject">
 <strong>${e(c.title)}${I('ArrowRight', 19)}</strong>
 <span class="home-hook">${e(c.level === 'Beginner' ? hooks[base.id] : c.description)}</span>
 <span class="home-meta"><b>${c.level}</b> ${context} ${progress ? '' : `<span>${I('Clock', 14)}${c.time} min</span>`}</span>
 ${progress ? line(n, c.lessons.length) : ''}
 </span></button>`
}
export function landing(db) {
  const step = nextStep(db)
  const fresh = step.kind === 'new'
  return `<main class="landing">
 <div class="wrapper welcome${fresh ? '' : ' returning'}">
 ${fresh ? intro() : returning(step)}
 <div class="pop-up">${world}</div></div>
 <div class="wrapper">
 ${fresh || step.kind === 'quick' ? '' : quickBanner(db)}
 <section aria-labelledby="home-courses">
 <div class="row home-choose"><h2 id="home-courses" tabindex="-1">${fresh ? 'Choose a course' : 'Your course paths'}</h2>
 ${jump('trips', 'Field trips', 'link-button', 'Compass')}</div>
 <div class="home-courses">${catalog.map((c) => homeCourse(db, c)).join('')}</div>
 </section>
 ${acrossSection(db)}
 <div class="home-tools">
 <div><h2>Bring your own material</h2><p>Make flashcards with text, fill-in-the-blanks or hidden parts of a picture.</p></div>
 <div class="actions">${btn('add', 'Create cards', 'Plus')}${btn('import', 'Import cards', 'Upload')}</div>
 </div>
 <footer class="home-foot"><small>${I('CloudOff', 16)} Works offline</small>${fresh ? '' : tryIt()}${btn('settings', 'Settings &amp; backups', 'Settings', 'link-button')}</footer>
 </div>
 </main>`
}
