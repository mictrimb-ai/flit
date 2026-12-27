import { validConnections } from './connections.js'
import { idString } from '../notes.js'
import { day, schedule } from '../engine.js'
import { trips, readyFor } from './trip-problems.js'
import { validateQuick } from './quick.js'
import { family, unlocked } from './advancement.js'
import { check } from './answers.js'

// Lessons, reviews and optional drills run through the same feedback loop.
// The first unaided attempt is kept distinct from all work after a reveal.
export const EMPTY = { done: {}, skills: {}, attempts: 0, completions: 0, run: null }
export const track = (db, course) =>
  (course.trip ? db.learning?.trips : db.learning?.tracks)?.[course.id] ?? EMPTY
export const dueSkills = (t, now = Date.now()) =>
  Object.entries(t.skills)
    .filter(([, v]) => v.s && v.s.due <= now)
    .sort((a, b) => a[1].s.due - b[1].s.due)
    .map(([key]) => key)
export const needsWork = (t) => Object.keys(t.skills).filter((key) => t.skills[key].last < 3)
export const nextLesson = (t, course) => course.lessons.findIndex((l) => !t.done[l.id])
export const earned = (t, course) => course.lessons.filter((l) => t.done[l.id]).length
export const lessonById = (c, id) => c.lessons.find((l) => l.id === id)
export const skillId = (course, key) => 'skill-' + course.id + '-' + key
export function progress(db, course) {
  if (!unlocked(db, course)) throw Error('Complete the previous level first.')
  db.learning ??= { tracks: {} }
  if (course.trip) {
    db.learning.trips ??= {}
    return (db.learning.trips[course.id] ??= structuredClone(EMPTY))
  }
  db.learning.selected = course.id
  db.learning.levels ??= {}
  db.learning.levels[family(course)] = course.id
  return (db.learning.tracks[course.id] ??= structuredClone(EMPTY))
}
function newRun(kind, lesson, items) {
  if (!items.length) return null
  return {
    kind,
    lesson,
    items,
    pos: 0,
    stage: kind === 'lesson' ? 'model' : 'question',
    hint: false,
    first: 0,
    answers: [],
    draft: [],
    outcomes: [],
    model: {},
    started: Date.now(),
  }
}
export function begin(db, c, index, kind = 'lesson', keys = []) {
  if (!!c.trip !== (kind === 'trip')) throw Error('Choose the right activity.')
  if (
    c.trip &&
    (keys.length > 3 ||
      new Set(keys).size !== keys.length ||
      keys.some((k) => !Object.hasOwn(c.skills, k) || !readyFor(db, c.skills[k])))
  )
    throw Error('Complete the related lesson first.')
  const t = progress(db, c)
  const l = c.lessons[index]
  if (kind === 'lesson' && !l) throw Error('Lesson not found.')
  const list = kind === 'lesson' ? l.skills : keys
  if (!list.length || list.some((k) => !Object.hasOwn(c.skills, k))) throw Error('No skills available.')
  t.run = newRun(kind, l?.id || '', list)
  return t.run
}
export function currentTask(t, c) {
  const r = t.run
  if (!r || !['question', 'feedback'].includes(r.stage)) return null
  const k = r.items[r.pos],
    spec = c.skills[k],
    seed = t.skills[k]?.seen || 0
  const result = spec.make(seed)
  return { ...result, key: k, title: spec.title, seed }
}
export function mark(t, c, values, show = false) {
  const r = t.run
  if (r?.stage !== 'question') return
  const task = currentTask(t, c)
  const answers = task.fields.map((f, i) => String(values[i] ?? '').trim())
  if (!show) {
    for (let i = 0; i < answers.length; i++) {
      if (!answers[i]) return { i, message: 'Fill in this part or choose “Show solution”.' }
      const result = check(task.fields[i], answers[i])
      if (result.invalid) return { i, message: result.message }
    }
  }
  r.answers = answers
  r.draft = []
  r.stage = 'feedback'
  r.show = show
}
export function inspect(t, c) {
  const task = currentTask(t, c),
    r = t.run
  const results = task.fields.map((f, i) => check(f, r.answers[i]))
  const correct = !r.show && !results.some((v) => v.ok === false)
  const self = correct && results.some((v) => v.ok === null)
  return { results, correct, self }
}
// Only one observation per question, even when several retrieval attempts follow.
export function endAttempt(db, c, accept = false, now = Date.now()) {
  const t = track(db, c),
    r = t.run
  if (!r || r.stage !== 'feedback') return
  const { correct, self } = inspect(t, c)
  if (!correct || (self && !accept)) {
    r.first = 1
    r.hint = false
    r.answers = []
    r.draft = []
    r.show = false
    r.stage = 'question'
    return
  }
  const rating = r.first || (r.hint ? 2 : 3)
  record(db, c, rating, now)
}
export function skipAttempt(db, c, now = Date.now()) {
  const r = track(db, c).run
  if (r?.stage === 'feedback') record(db, c, 1, now)
}
function record(db, c, rating, now) {
  const t = track(db, c),
    r = t.run,
    key = r.items[r.pos]
  const v = (t.skills[key] ??= { s: null, last: 0, seen: 0, independent: 0 })
  if (c.trip && !v.seen) v.debut = rating
  const counted = !c.trip && r.kind !== 'practice' && (!v.s || v.s.due <= now)
  if (counted) {
    v.s = schedule(v, now)[rating - 1]
    db.logs.push({ id: skillId(c, key), day: day(new Date(now)), time: now, rating })
  }
  // Measure the gap from the last finished problem to the start of this round.
  // A tab left open overnight cannot turn an immediate retry into a delayed solve.
  // A worked example just before this problem breaks the delayed-recall test.
  if (r.afterGuide) v.afterGuide = true
  else delete v.afterGuide
  v.repeated =
    !r.afterGuide &&
    rating === 3 &&
    v.last === 3 &&
    (v.repeated === true ||
      (Number.isSafeInteger(v.at) && now >= r.started && r.started - v.at >= 86400000))
  v.selfCheck = currentTask(t, c).fields.some((f) => f.type === 'explain') && rating !== 1
  v.last = rating
  v.seen++
  v.at = now
  if (rating === 3) v.independent++
  r.outcomes.push({ key, rating, counted })
  t.attempts++
  r.answers = []
  r.first = 0
  r.hint = false
  r.draft = []
  r.show = false
  r.pos++
  if (r.pos >= r.items.length) {
    r.stage = 'report'
    delete r.scratch
    const lesson = lessonById(c, r.lesson)
    if (r.kind === 'lesson' && lesson) {
      t.done[lesson.id] = {
        at: now,
        independent: r.outcomes.filter((o) => o.rating === 3).length,
        total: r.items.length,
      }
      t.completions++
    }
  } else r.stage = 'question'
}
export const knownSkills = (t) => Object.keys(t.skills)
const safeMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x)
const strings = (x) => Array.isArray(x) && x.every((v) => typeof v === 'string')
const natural = (n) => Number.isSafeInteger(n) && n >= 0
const bounds = {
  fares: [0, 12],
  expression: [0, 10],
  balance: [0, 3],
  cross: [0, 10],
  edges: [0, 2],
  recap: [0, 3],
}
export function validateLearning(db, catalog) {
  validateQuick(db)
  const learning = db.learning
  if (learning === undefined) return
  const bad = () => {
    throw Error('Incompatible course progress. Nothing was replaced.')
  }
  if (
    !safeMap(learning) ||
    !safeMap(learning.tracks) ||
    !validConnections(learning, catalog) ||
    (learning.selected && !catalog.some((c) => c.id === learning.selected))
  )
    bad()
  if (
    learning.selected &&
    !unlocked(
      db,
      catalog.find((c) => c.id === learning.selected),
    )
  )
    bad()
  if (learning.levels !== undefined) {
    if (!safeMap(learning.levels)) bad()
    for (const [base, id] of Object.entries(learning.levels)) {
      const c = catalog.find((c) => c.id === id)
      if (!c || family(c) !== base || !unlocked(db, c)) bad()
    }
  }
  if (learning.trips !== undefined && !safeMap(learning.trips)) bad()
  const groups = [
    [learning.tracks, catalog],
    [learning.trips ?? {}, trips],
  ]
  for (const [tracks, courses] of groups)
    for (const [id, t] of Object.entries(tracks)) {
      const c = courses.find((c) => c.id === id)
      if (
        !c ||
        !unlocked(db, c) ||
        !safeMap(t) ||
        !safeMap(t.skills) ||
        !safeMap(t.done) ||
        (t.deckId !== undefined && !idString(t.deckId)) ||
        !natural(t.attempts) ||
        !natural(t.completions)
      )
        bad()
      for (const [id, d] of Object.entries(t.done)) {
        if (!lessonById(c, id) || !d || !natural(d.independent) || !natural(d.total) || !natural(d.at))
          bad()
      }
      for (const [k, v] of Object.entries(t.skills)) {
        if (
          !Object.hasOwn(c.skills, k) ||
          !v ||
          (c.trip &&
            (v.s !== null || ![1, 2, 3].includes(v.debut) || !v.seen || !readyFor(db, c.skills[k]))) ||
          !natural(v.seen) ||
          v.seen > 1e8 ||
          !natural(v.independent) ||
          v.independent > v.seen ||
          (v.at !== undefined && !natural(v.at)) ||
          (v.repeated !== undefined &&
            (typeof v.repeated !== 'boolean' || (v.repeated && (v.last !== 3 || v.independent < 2)))) ||
          (v.afterGuide !== undefined && (v.afterGuide !== true || c.trip || v.repeated)) ||
          (v.selfCheck !== undefined && typeof v.selfCheck !== 'boolean') ||
          ![1, 2, 3].includes(v.last)
        )
          bad()
        if (
          v.s &&
          (![
            'due',
            'stability',
            'difficulty',
            'scheduled_days',
            'reps',
            'lapses',
            'learning_steps',
            'last_review',
          ].every((prop) => Number.isFinite(v.s[prop]) && v.s[prop] >= 0) ||
            ![1, 2, 3].includes(v.s.state) ||
            v.s.difficulty > 10 ||
            v.s.stability <= 0 ||
            v.s.stability > 1e6)
        )
          bad()
      }
      const r = t.run
      if (!r) continue
      if (
        !(c.trip ? ['trip'] : ['lesson', 'practice', 'review']).includes(r.kind) ||
        !['model', 'question', 'feedback', 'report'].includes(r.stage) ||
        !strings(r.items) ||
        !r.items.length ||
        r.items.some((k) => !Object.hasOwn(c.skills, k)) ||
        !natural(r.pos) ||
        !strings(r.draft) ||
        !strings(r.answers) ||
        !safeMap(r.model) ||
        !Array.isArray(r.outcomes) ||
        r.outcomes.length !== r.pos ||
        r.outcomes.some((o, i) => !o || o.key !== r.items[i] || ![1, 2, 3].includes(o.rating)) ||
        ![0, 1].includes(r.first) ||
        typeof r.hint !== 'boolean'
      )
        bad()
      if (
        (r.stage === 'report' ? r.pos !== r.items.length : r.pos >= r.items.length) ||
        ((r.kind === 'lesson' || r.stage === 'model') && !lessonById(c, r.lesson))
      )
        bad()
      if (
        r.items.length > Object.keys(c.skills).length ||
        new Set(r.items).size !== r.items.length ||
        !natural(r.started) ||
        (r.afterGuide !== undefined &&
          (r.afterGuide !== true || r.kind !== 'practice' || r.items.length !== 1)) ||
        (r.quick !== undefined &&
          (!natural(r.quick) || r.items.length !== 1 || !['review', 'trip'].includes(r.kind))) ||
        (r.scratch !== undefined && (typeof r.scratch !== 'string' || r.scratch.length > 4000))
      )
        bad()
      const lesson = lessonById(c, r.lesson)
      if (
        r.kind === 'lesson' &&
        (lesson.skills.length !== r.items.length || r.items.some((key, i) => key !== lesson.skills[i]))
      )
        bad()
      if (
        r.kind !== 'lesson' &&
        (r.lesson !== '' ||
          r.stage === 'model' ||
          (c.trip
            ? r.items.length > 3 || r.items.some((k) => !readyFor(db, c.skills[k]))
            : r.items.some((key) => !t.skills[key])))
      )
        bad()
      if (Object.keys(r.model).some((key) => key !== 'v' && key !== 'results' && key !== 'guess')) bad()
      if (
        r.model.guess !== undefined &&
        (lesson?.model !== 'trials' || !natural(r.model.guess) || r.model.guess > 10)
      )
        bad()
      if (r.model.results !== undefined) {
        const format =
          lesson?.model === 'spinner' ? /^[0-9]$/ : lesson?.model === 'trials' ? /^[01]{1000}$/ : null
        if (!format || typeof r.model.results !== 'string' || !format.test(r.model.results)) bad()
      }
      if (r.model.v !== undefined) {
        const limits = bounds[lesson?.model] ?? lesson?.range
        if (!limits || !Number.isInteger(r.model.v) || r.model.v < limits[0] || r.model.v > limits[1])
          bad()
      }
      if (r.stage === 'feedback' && currentTask(t, c).fields.length !== r.answers.length) bad()
    }
}
