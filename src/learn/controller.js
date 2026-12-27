import { openCoach } from './coach.js'
import { connectionPicker } from './connect-ui.js'
import { mapContent, mindMap } from './mind.js'
import { enroll } from './decks.js'
import { trips, route } from './trip-problems.js'
import { readPlan } from './quick.js'
import { tripPage } from './trips.js'
import { runExperiment } from './festival-models.js'
import { $, e, buttons, count, onLocalSubmit } from '../ui.js'
import { family, unlocked, milestones } from './advancement.js'
import { lockedPreview } from './levels-ui.js'
import { catalog, preferred, allCourses, findCourse } from './catalog.js'
import { home, selected, jump, cardTile } from './home.js'
import { player, lessonIntro, modelBody } from './lesson.js'
import {
  begin,
  track,
  progress,
  lessonById,
  nextLesson,
  knownSkills,
  needsWork,
  dueSkills,
  mark,
  endAttempt,
  skipAttempt,
} from './state.js'

let destination = null
let screen = 'home',
  subject = ''
export function resetCourses() {
  destination = null
  screen = 'home'
  subject = ''
}
const context = (db) => (screen === 'player' && destination ? destination : selected(db))
export const courseActive = (db) => screen === 'player' && !!track(db, context(db)).run
export function courseView(db) {
  if (screen === 'trips') return tripPage(db)
  const c = context(db)
  return courseActive(db) ? player(c, track(db, c), db) : home(db, screen === 'outline', subject)
}
function mixed(keys) {
  const order = [...keys]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}
// While dragging, keep the actual range element in the DOM so pointer capture,
// assistive technology and keyboard focus survive each model update.
function changeModel(control, value, r, lesson) {
  const sampling = control.hasAttribute('data-trial')
  if (sampling && lesson.model === 'trials' && r.model.results) delete r.model.results
  else if (sampling) r.model.results = runExperiment(lesson.model)
  else if (lesson.model === 'spinner') delete r.model.results
  r.model.v = value
  const lab = control.closest('.lab-body')
  const setsOpen = lab.querySelector('.set-results')?.open
  const content = modelBody(lesson, r)
  const fragment = document.createElement('template')
  fragment.innerHTML = content
  if (setsOpen && fragment.content.querySelector('.set-results'))
    fragment.content.querySelector('.set-results').open = true
  const target = fragment.content.querySelector('[data-model-input]')
  const slider = lab.querySelector('[data-model-input]')
  if (slider && target) {
    const before = slider.closest('.lab-controls')
    const after = target.closest('.lab-controls')
    slider.value = target.value
    before.querySelector('output').value = target.value
    const nextButtons = after.querySelectorAll('button')
    before.querySelectorAll('button').forEach((b, i) => {
      b.disabled = nextButtons[i].disabled
      b.dataset.move = nextButtons[i].dataset.move
    })
    while (before.previousSibling) before.previousSibling.remove()
    while (before.nextSibling) before.nextSibling.remove()
    while (after.previousSibling) before.before(fragment.content.firstChild)
    while (after.nextSibling) before.after(fragment.content.lastChild)
    if (sampling) lab.querySelector('[data-trial]')?.focus({ preventScroll: true })
    if (control.disabled) slider.focus({ preventScroll: true })
  } else {
    const keyboard = control.matches(':focus-visible')
    lab.replaceChildren(fragment.content)
    if (keyboard)
      (
        (sampling && lab.querySelector('[data-trial]')) ||
        lab.querySelector('[data-move="' + value + '"]') ||
        lab.querySelector('[data-move]')
      )?.focus({
        preventScroll: true,
      })
  }
}
export function connectLearning({ getDB, save, show, modal, close, toast }) {
  let dirty = false,
    writing
  function flush() {
    if (dirty) {
      dirty = false
      clearTimeout(writing)
      save(getDB())
    }
  }
  function changed() {
    dirty = true
    clearTimeout(writing)
    writing = setTimeout(flush, 260)
  }
  function view(next = screen, persist = true) {
    if (next === 'player' && !destination) {
      const db = getDB(),
        c = selected(db),
        t = track(db, c)
      if (t.run?.kind === 'lesson') enroll(db, c, t)
    }
    if (persist) {
      dirty = true
      flush()
    }
    if (next !== 'player') destination = null
    screen = next
    show()
    if (screen === 'player' || screen === 'trips') {
      const heading = $('main h1')
      if (heading) {
        heading.tabIndex = -1
        heading.focus({ preventScroll: true })
      }
      if (window.matchMedia('(pointer:fine)').matches) $('#field-0')?.focus({ preventScroll: true })
    }
  }
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush()
  })
  document.addEventListener('change', flush)
  document.addEventListener('input', (ev) => {
    const input = ev.target
    if (
      !input.matches(
        '#scratch, #answer-form input, #answer-form textarea, [data-model-input], [data-predict]',
      )
    )
      return
    const db = getDB(),
      c = context(db),
      r = track(db, c).run
    if (!r) return
    if (input.matches('[data-predict]')) {
      if (input.value === '') delete r.model.guess
      else r.model.guess = Number(input.value)
    } else if (input.matches('[data-model-input]'))
      changeModel(input, +input.value, r, lessonById(c, r.lesson))
    else if (input.id === 'scratch') r.scratch = input.value
    else {
      r.draft = Array.from(input.form.elements)
        .filter((f) => f.name.startsWith('field-'))
        .map((f) => f.value)
      input.removeAttribute('aria-invalid')
      $('#error-' + input.id).textContent = ''
    }
    changed()
  })
  function submit(reveal = false) {
    const form = $('#answer-form')
    if (!form) return
    const db = getDB(),
      c = context(db),
      t = track(db, c)
    const fail = mark(t, c, [...new FormData(form).values()], reveal)
    if (fail) {
      const input = $('#field-' + fail.i)
      input.setAttribute('aria-invalid', 'true')
      $('#error-' + input.id).textContent = fail.message
      input.focus()
      return
    }
    view()
  }
  onLocalSubmit($('#app'), (form) => {
    if (form.id === 'answer-form') submit()
  })
  document.addEventListener('click', (ev) => {
    const linker = ev.target.closest('[data-draw-link],[data-edit-link]')
    if (linker) {
      const box = linker.closest('.mind-stage'),
        db = getDB(),
        c = selected(db),
        t = track(db, c)
      connectionPicker({
        box,
        db,
        c,
        modal,
        close,
        edit: linker.dataset.editLink,
        finish: (a, b, notice) => {
          const all =
            !!box.querySelector('.band-scroll') || ![a, b].every((key) => key.startsWith(c.id + '/'))
          const old = box.closest('.mind-map')
          const scroll = box.querySelector('.band-scroll')?.scrollTop ?? 0
          const scope = all ? 'all' : 'level'
          const key = (addr) => (all ? addr : addr.slice(c.id.length + 1))
          const fragment = document.createElement('template')
          fragment.innerHTML = mindMap(c, t, db)
          old.querySelector('summary').innerHTML = fragment.content.querySelector('summary').innerHTML
          box.innerHTML = mapContent(c, t, key(a), key(b), db, scope)
          const scroller = box.querySelector('.band-scroll')
          if (scroller) scroller.scrollTop = scroll
          const focus = box.querySelector('.my-reason button') ?? box.querySelector('[data-draw-link]')
          focus?.focus({ preventScroll: true })
          box.querySelector('.mind-info').scrollIntoView({ block: 'nearest' })
          save(db)
          toast(notice)
        },
      })
      return
    }
    const pin = ev.target.closest('button[data-concept],button[data-return-map],button[data-map-scope]')
    if (pin) {
      const box = pin.closest('.mind-stage')
      const key = pin.dataset.concept
      const picker = box.querySelector('.link-pick')
      if (picker && key) {
        picker.pick(key)
        return
      }
      if (pin.hasAttribute('data-return-map')) {
        box.querySelector('.bubble[aria-pressed=true]').focus()
        return
      }
      const db = getDB(),
        c = selected(db),
        t = track(db, c)
      const fromLink = pin.closest('.mind-links')
      const from = box.querySelector('.bubble[aria-pressed=true]')?.dataset.concept
      const toggle = pin.dataset.mapScope
      const before = box.querySelector('.band-scroll')
      const scope = toggle ?? (before ? 'all' : 'level')
      const previousOffset = before?.scrollTop ?? 0
      const carry =
        from &&
        (scope === 'all' && !before
          ? c.id + '/' + from
          : scope === 'level' && before
            ? from.startsWith(c.id + '/')
              ? from.slice(c.id.length + 1)
              : null
            : from)
      box.innerHTML = mapContent(c, t, key ?? carry, from, db, scope)
      const detail = box.querySelector('.mind-info')
      const bubble = box.querySelector('.bubble[aria-pressed=true]')
      const scroll = box.querySelector('.band-scroll')
      if (scroll && bubble) {
        scroll.scrollTop = previousOffset
        const rect = bubble.getBoundingClientRect(),
          view = scroll.getBoundingClientRect()
        if (rect.top < view.top + 8 || rect.bottom > view.bottom - 8)
          scroll.scrollTop += rect.top - view.top + (rect.height - view.height) / 2
      }
      if (toggle) {
        box.querySelector('[data-map-scope][aria-pressed=true]')?.focus({ preventScroll: true })
        return
      }
      if (!detail || !bubble) return
      const narrow = box.clientWidth <= 960
      if (narrow || fromLink) {
        detail.focus({ preventScroll: true })
        detail.scrollIntoView({ block: 'nearest' })
      } else bubble.focus({ preventScroll: true })
      return
    }
    const b = ev.target.closest('button[data-learn],button[data-move]')
    if (!b || b.disabled) return
    const { learn: key, key: id, move } = b.dataset
    const db = getDB(),
      c = context(db),
      t = track(db, c),
      r = t.run
    if (move !== undefined) {
      changeModel(b, +move, r, lessonById(c, r.lesson))
      dirty = true
      flush()
      return
    }
    function start(index, kind, keys, course = c, afterGuide = false) {
      const existing = track(db, course).run
      const launch = () => {
        destination = null
        const run = begin(db, course, index, kind, keys)
        if (afterGuide) run.afterGuide = true
        view('player')
      }
      if (existing && existing.stage !== 'report') {
        if (
          (kind === 'lesson' && existing.lesson === course.lessons[index]?.id) ||
          (existing.kind === kind && kind === 'review')
        ) {
          destination = null
          progress(db, course)
          return view('player')
        }
        modal(
          'Start a different activity?',
          `<p>This ends the unfinished round in ${e(course.title)}. Your completed answers and review dates stay saved. Any unfinished answer and scratchpad notes will be cleared.</p>${buttons('Start new activity')}`,
          () => {
            close()
            launch()
          },
        )
      } else launch()
    }
    switch (key) {
      case 'home-next':
      case 'home-practice':
      case 'home-resume': {
        const course = findCourse(id)
        if (!course || !unlocked(db, course)) return
        const record = track(db, course)
        if (key === 'home-resume') {
          if (!record.run) return
          destination = null
          progress(db, course)
          return view('player')
        }
        if (key === 'home-practice') {
          const { remaining } = milestones(db, course)
          if (remaining.length) return start(-1, 'practice', [remaining[0]], course)
          return
        }
        const index = nextLesson(record, course)
        if (index >= 0) return start(index, 'lesson', [], course)
        return
      }
      case 'trip-lesson': {
        const [courseId, lessonId] = id.split('/')
        const course = catalog.find((c) => c.id === courseId)
        const index = course?.lessons.findIndex((l) => l.id === lessonId)
        if (index >= 0) return start(index, 'lesson', [], course)
        return
      }
      case 'across-map': {
        const [owner, skill] = id.split('/')
        const course = findCourse(owner)
        if (!course || !unlocked(db, course) || !Object.hasOwn(track(db, course).skills, skill)) return
        close()
        progress(db, course)
        view('outline')
        const map = $('.mind-map')
        map.open = true
        const bubble = Array.from(map.querySelectorAll('.bubble')).find(
          (node) => node.dataset.concept === skill,
        )
        bubble?.click()
        const target =
          map.clientWidth <= 960
            ? map.querySelector('.mind-info')
            : map.querySelector('.bubble[aria-pressed=true]')
        target?.focus({ preventScroll: true })
        target?.scrollIntoView({ block: 'center' })
        return
      }
      case 'map': {
        view('outline')
        const map = $('.mind-map')
        map.open = true
        map.querySelector('summary').focus({ preventScroll: true })
        map.scrollIntoView({ block: 'start' })
        return
      }
      case 'add-deck':
        enroll(db, c, t, true)
        return view()
      case 'trips':
        return view('trips')
      case 'trip-done':
        if (!c.trip || r?.stage !== 'report') return
        t.run = null
        return view('trips')
      case 'trip-one': {
        const trip = trips.find((candidate) => Object.hasOwn(candidate.skills, id))
        if (!trip) return
        const current = track(db, trip).run
        if (!current || current.stage === 'report') begin(db, trip, -1, 'trip', [id])
        destination = trip
        return view('player')
      }
      case 'start-trip':
      case 'trip-new':
      case 'trip-retry': {
        const trip = trips.find((candidate) => candidate.id === id)
        if (!trip) return
        const current = track(db, trip).run
        if (key !== 'start-trip' && current?.stage !== 'report') return
        if (!current || key !== 'start-trip') {
          const items =
            key === 'trip-retry'
              ? current.outcomes.filter((o) => o.rating !== 3).map((o) => o.key)
              : route(db, trip).items
          if (!items.length) return
          begin(db, trip, -1, 'trip', items)
        }
        destination = trip
        return view('player')
      }
      case 'browse': {
        const list = catalog
          .filter((course) => course.id !== family(c))
          .map((base) => preferred(db, base))
        modal(
          'Switch course',
          `<div class="switch-list">${list.map((course) => cardTile(course, track(db, course))).join('')}</div><small>Your current progress stays saved.</small>`,
        )
        $('#dialog').classList.add('switch-dialog')
        return
      }
      case 'level':
      case 'choose': {
        const target = findCourse(id)
        if (!target) return
        if (!unlocked(db, target)) return modal('Unlock ' + target.level, lockedPreview(db, target))
        close()
        progress(db, target)
        view('outline')
        if (key === 'level' || b.closest('.landing') || b.closest('.sample-dialog')) {
          const h = $('.feature h1')
          h.tabIndex = -1
          h.focus({ preventScroll: true })
        }
        return
      }
      case 'outline':
        return view('outline')
      case 'back':
        resetCourses()
        return view('home', false)
      case 'filter':
        subject = id
        return view('home', false)
      case 'lesson':
        return start(Number(id), 'lesson')
      case 'resume':
        return view('player')
      case 'leave-report':
        t.run = null
        return view('outline')
      case 'coach':
      case 'single': {
        const owner = b.dataset.course ? findCourse(b.dataset.course) : c
        if (
          owner &&
          family(owner) === family(c) &&
          unlocked(db, owner) &&
          Object.hasOwn(owner.skills, id) &&
          track(db, owner).skills[id]
        ) {
          const practice = () => start(-1, 'practice', [id], owner, key === 'coach')
          if (key === 'coach')
            return openCoach({
              c: owner,
              key: id,
              record: track(db, owner).skills[id],
              modal,
              close,
              solo: practice,
            })
          return practice()
        }
        return
      }
      case 'weak':
        return start(-1, 'practice', mixed(needsWork(t)))
      case 'fresh':
        return start(-1, 'practice', mixed(knownSkills(t)).slice(0, 8))
      case 'revisit':
        return start(
          -1,
          'practice',
          r.outcomes.filter((o) => o.rating < 3).map((o) => o.key),
        )
      case 'review':
        return start(-1, 'review', dueSkills(t))
      case 'choose-review': {
        const due = allCourses.filter((c) => dueSkills(track(db, c)).length)
        return modal(
          'Skills ready for review',
          due
            .map((c) =>
              jump(
                'choose',
                e(c.title) + ' · ' + c.level + ' · ' + count(dueSkills(track(db, c)).length, 'skill'),
                'secondary',
                'ChevronRight',
                c.id,
              ),
            )
            .join(''),
        )
      }
      case 'try':
        r.stage = 'question'
        return view()
      case 'hint':
        r.hint = true
        return view()
      case 'reference': {
        const lesson = lessonById(c, r.lesson)
        r.hint = true
        view()
        modal(lesson.title, lessonIntro(lesson, r))
        $('#dialog').classList.add('reference-dialog')
        return
      }
      case 'show':
        return submit(true)
      case 'skip':
        skipAttempt(db, c)
        return view()
      case 'accept':
      case 'retry':
        endAttempt(db, c, key === 'accept')
        return view()
    }
  })
  // Quick sessions launch the same resumable rounds as an ordinary course or trip.
  return function launchQuickProblem() {
    const db = getDB()
    const item = readPlan(db, db.quick)?.next
    if (!item || item.kind === 'card') return
    const trip = item.kind === 'trip'
    const course = (trip ? trips : allCourses).find((c) => c.id === item.owner)
    if (item.status === 'resume') {
      progress(db, course)
    } else {
      const r = begin(db, course, -1, trip ? 'trip' : 'review', [item.key])
      r.quick = db.quick.at
    }
    destination = trip ? course : null
    view('player')
  }
}
