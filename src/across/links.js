import { findCourse } from '../learn/catalog.js'
import { concepts } from '../learn/concepts.js'
import { courseDeck } from '../learn/decks.js'
import { pretty } from '../learn/answers.js'
import { stories } from './stories.js'

function idea(db, address) {
  const [id, key] = address.split('/')
  const record = db.learning?.tracks?.[id]?.skills?.[key]
  if (!record?.seen) return null
  const owner = findCourse(id)
  const [label, meaning] = (owner.concepts ?? concepts[id])[key]
  return { address, record, owner, label, meaning }
}

// Computed from existing answers. Opening, solving and leaving a story do
// not create a connection record, advance a level or re-rate either skill.
export function across(db) {
  return stories
    .flatMap((story) => {
      const a = idea(db, story.a),
        b = idea(db, story.b)
      if (!a || !b) return []
      return [{ story, a, b, latest: Math.max(a.record.at ?? 0, b.record.at ?? 0) }]
    })
    .sort((x, y) => y.latest - x.latest)
}

export function draft(db, pair, task) {
  const existing = db.cards.find((card) => card.q === task.body)
  if (existing) return null
  const deck = courseDeck(db, pair.a.owner) ?? courseDeck(db, pair.b.owner)
  return {
    deck: deck?.id,
    q: task.body,
    a: pretty(task.field),
    note: task.steps.join('\n') + '\n\n' + pair.story.link,
  }
}

export function numbers(pair) {
  return (pair.a.record.seen + pair.b.record.seen - 2) % 6
}
