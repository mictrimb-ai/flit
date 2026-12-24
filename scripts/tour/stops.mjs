import { starter } from '../../src/starter.js'
import { catalog, allCourses, levelsFor } from '../../src/learn/catalog.js'
import { enroll, courseDeck } from '../../src/learn/decks.js'
import { availableNotes, addLessonCards } from '../../src/learn/recall.js'
import { complete, answer } from '../../tests/levels-fixture.js'
import {
  begin,
  progress,
  currentTask,
  mark,
  endAttempt,
  skipAttempt,
  track,
  validateLearning,
} from '../../src/learn/state.js'
import { validate } from '../../src/engine.js'
import { pretty } from '../../src/learn/answers.js'

// Synthetic profiles exercise the same lesson generators and rating logic as a learner.
function simulate(c = catalog[0], mode = 'mix', n = 6, at = Date.now() - 2 * 86400000, db = starter()) {
  let k = 0
  const t = progress(db, c)
  for (let i = 0; i < n; i++) {
    const r = begin(db, c, i)
    r.started = at
    r.stage = 'question'
    for (const key of r.items) {
      k++
      if (mode === 'miss' || (mode === 'mix' && k % 4 === 0)) {
        mark(t, c, [], true)
        skipAttempt(db, c, at)
      } else {
        r.hint = mode === 'mix' && k % 5 === 0
        mark(t, c, currentTask(t, c).fields.map(pretty))
        endAttempt(db, c, true, at)
      }
    }
  }
  return db
}
const now = Date.now(),
  ago = (n) => now - n * 86400000
const first = starter()
const all = starter()
for (const c of catalog) {
  simulate(c, 'mix', 6, ago(5), all)
  track(all, c).run = null
}
const rail = catalog[0]
const cards = simulate(rail, 'mix', 2, ago(2))
const fresh = complete(starter(), rail, 3, 1, ago(20))
addLessonCards(
  fresh,
  rail,
  courseDeck(fresh, rail),
  availableNotes(fresh, rail).map((n) => n.key),
)
const near = complete(starter(), rail, 11, 6, ago(2))
const [, mid, hard] = levelsFor(rail)
const shelf = complete(complete(starter(), rail, 13), mid, 9)
const jackpot = starter()
const [fair, gate, prize] = levelsFor(catalog[2])
complete(complete(jackpot, fair, 13), gate, 9)
begin(jackpot, prize, 0)
const held = progress(shelf, hard)
begin(shelf, hard, 0)
enroll(shelf, hard, held)
const saved = simulate(rail, 'mix', 5, ago(5))
const t = track(saved, rail)
const repeated = begin(saved, rail, -1, 'review', ['fixed', 'change', 'total'])
repeated.started = ago(1)
for (const skill of repeated.items) {
  mark(t, rail, currentTask(t, rail).fields.map(pretty))
  endAttempt(saved, rail, true, ago(1))
}
const last = begin(saved, rail, 5)
last.stage = 'question'
for (const skill of last.items) {
  mark(t, rail, currentTask(t, rail).fields.map(pretty))
  endAttempt(saved, rail, true, now)
}
const mapSample = structuredClone(saved)
complete(mapSample, mid, 9, 6, ago(1))
simulate(hard, 'mix', 6, now, mapSample)
track(mapSample, hard).run = null
progress(mapSample, rail)
const prob = starter()
begin(prob, catalog[2], 4)
for (const db of [prob, saved, fresh, all, cards, near, shelf, jackpot, mapSample])
  for (const c of allCourses) {
    const t = db.learning?.tracks[c.id]
    if (t && !t.deckId) enroll(db, c, t)
  }
const review = complete(complete(complete(starter(), fair, 14), gate, 10), prize, 4)
const sampleRun = begin(review, prize, -1, 'practice', ['base', 'flags', 'infer'])
answer(review, prize, false)
answer(review, prize, true)
sampleRun.hint = true
answer(review, prize, true)
const fullMap = ['.feature [data-learn=resume]', '[data-learn=map]', '[data-map-scope=all]']
const together = complete(
  complete(complete(starter(), catalog[2], 2, 1, ago(3)), catalog[1], 1, 1, ago(2)),
  catalog[0],
  3,
  1,
  ago(1),
)
export const stops = [
  [
    'Try a challenge',
    'Make a prediction, then move the slider to see what changes. Explore a course or jump to another stop.',
    first,
    [],
  ],
  [
    'Watch ideas connect',
    'Pick a bubble or switch to All levels. Follow a dashed link to see how a familiar idea supports a harder one.',
    mapSample,
    ['.feature [data-learn=resume]', '[data-learn=map]', 'focus-map'],
  ],
  [
    'Earn the next level',
    'One independent solve left. Try “Practice toward unlock”, then explore Intermediate and see your new course path.',
    near,
    ['focus-levels'],
  ],
  [
    'Try Hard probability',
    'Which tickets made the scanner beep? Reveal the reasoning one step at a time, then try new numbers.',
    jackpot,
    ['.feature [data-learn=resume]'],
  ],
  [
    'Find your decks',
    'Starting a level adds six core cards. Choose any of the three decks to filter this sample library.',
    shelf,
    ['nav [data-to=Library]'],
  ],
  [
    'Predict the draw',
    'Guess how many of the first ten will be gold. Draw tokens, then open “Explore 100 sets of 10”.',
    prob,
    ['.feature [data-learn=resume]'],
  ],
  [
    'Keep a lesson',
    'Preview a hidden label and check the answer. Add the group to a deck to study it.',
    cards,
    ['.feature [data-learn=resume]', '[data-act=lesson-cards]', '.keep-details summary'],
  ],
  [
    'Take a field trip',
    'Choose any destination. All 18 decisions are unlocked in this sample.',
    all,
    ['.feature [data-learn=trips]'],
  ],
  [
    'Read the results',
    'All six lessons are finished. Compare independent solutions with repeat successes after a day.',
    saved,
    ['.feature [data-learn=resume]'],
  ],
  [
    'Try a quick session',
    'Choose a field decision, a due problem or a few cards. Start with any combination.',
    fresh,
    ['[data-act=quick-plan]'],
  ],
  [
    'Compare backups',
    'Compare two sample collections. Even “Replace collection” only changes this temporary example.',
    fresh,
    ['restore-preview'],
  ],
  [
    'Explain a connection',
    'If two more rides cost $6 extra, what is the slope? Link it to the unit rate, then decide whether to keep your explanation.',
    mapSample,
    [
      ...fullMap,
      '.bubble[data-concept="rail-intermediate/slope"]',
      '[data-draw-link]',
      '.bubble[data-concept="rail/change"]',
    ],
  ],
  [
    'Get unstuck',
    'Learn how to cancel a shared cost. Fill in one step, then try a different pair of receipts on your own.',
    mapSample,
    [...fullMap, '.bubble[data-concept="rail-hard/cancel"]', '.mind-info [data-learn=coach]'],
  ],
  [
    'Choose a review',
    'A missed problem and an assisted one each led to a suggestion. Reveal the false alarms diagram or choose just the other prompt.',
    review,
    ['.feature [data-learn=resume]', '[data-act=suggested-cards]', '.keep-details>summary'],
  ],
  [
    'Connect two courses',
    'Try a problem that needs two ideas. Pick either bubble to see it in context on its course map.',
    together,
    ['focus-across'],
  ],
]
for (const [, , obj] of stops) {
  validate(obj)
  validateLearning(obj, allCourses)
}
