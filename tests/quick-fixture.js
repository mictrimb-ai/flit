import { starter } from '../src/starter.js'
import { uid, schedule } from '../src/engine.js'
import { catalog } from '../src/learn/catalog.js'
import { begin, progress, mark, endAttempt, currentTask } from '../src/learn/state.js'
import { pretty } from '../src/learn/answers.js'
import { addLessonCards, availableNotes } from '../src/learn/recall.js'

export function sample(now = Date.now()) {
  const db = starter(),
    c = catalog[0],
    t = progress(db, c)
  const at = now - 20 * 86400000
  const r = begin(db, c, 0)
  r.started = at
  r.stage = 'question'
  for (const key of r.items) {
    mark(t, c, currentTask(t, c).fields.map(pretty))
    endAttempt(db, c, true, at)
  }
  t.run = null
  addLessonCards(
    db,
    c,
    { id: uid(), name: 'Rail practice', style: 'book' },
    availableNotes(db, c).map((n) => n.key),
  )
  db.cards[0].s = schedule(db.cards[0], at)[2]
  return db
}
