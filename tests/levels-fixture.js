import { begin, track, currentTask, mark, endAttempt, skipAttempt } from '../src/learn/state.js'
import { enroll } from '../src/learn/decks.js'
import { pretty } from '../src/learn/answers.js'

export function answer(db, c, independent = true, at = Date.now()) {
  const t = track(db, c)
  t.run.stage = 'question'
  const fields = currentTask(t, c).fields
  mark(t, c, independent ? fields.map(pretty) : [], !independent)
  if (independent) endAttempt(db, c, true, at)
  else skipAttempt(db, c, at)
}
export function complete(db, c, limit = Infinity, n = 6, at = Date.now()) {
  let count = 0
  for (let i = 0; i < n; i++) {
    const run = begin(db, c, i)
    enroll(db, c, track(db, c))
    for (const _ of run.items) answer(db, c, count++ < limit, at)
  }
  track(db, c).run = null
  return db
}
