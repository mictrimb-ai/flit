import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { validate, makeCard, uid, schedule } from '../src/engine.js'
import { upsertNote, removeOrphans } from '../src/notes.js'
import { catalog } from '../src/learn/catalog.js'
import { progress, validateLearning } from '../src/learn/state.js'
import { addLessonCards, availableNotes } from '../src/learn/recall.js'
import { recallImage, recallSamples } from '../src/learn/recall-art.js'

function unlock(db, c, idx) {
  const t = progress(db, c),
    l = c.lessons[idx]
  t.done[l.id] = { at: Date.now(), independent: 2, total: l.skills.length }
}
const createDeck = () => ({ id: uid(), name: 'Review deck', style: 'book' })
test('lesson notes are opt-in and preserve personal edits, schedules and linked prompts', () => {
  const db = starter(),
    all = new Set(),
    seenImages = new Set()
  const deck = createDeck()
  for (const c of catalog) {
    assert.deepEqual(availableNotes(db, c), [])
    for (const [i, l] of c.lessons.entries()) {
      unlock(db, c, i)
      const notes = availableNotes(db, c, l.id)
      assert.ok(notes.length >= 2)
      for (const { note, key, rows, saved } of notes) {
        assert.ok(!all.has(key))
        all.add(key)
        assert.ok(!saved)
        assert.ok(rows.every((r) => r.q && r.a && r.note))
        if (note.type === 'image') {
          seenImages.add(note.sample)
          const svg = decodeURIComponent(recallImage(note.sample).split(',')[1])
          assert.ok(rows.every((r) => svg.includes('>' + r.a + '<')))
        }
      }
      const ids = notes.map((n) => n.key)
      assert.equal(addLessonCards(db, c, deck, ids), notes.flatMap((n) => n.rows).length)
      assert.equal(addLessonCards(db, c, createDeck(), ids), 0)
      assert.ok(availableNotes(db, c, l.id).every((note) => note.saved === deck.id))
    }
  }
  assert.equal(seenImages.size, 5)
  assert.ok([...seenImages].every((sample) => recallSamples.includes(sample)))
  const card = db.cards.find((x) => x.deck === deck.id && !x.group)
  card.s = schedule(card)[2]
  card.a = 'Personal answer'
  const old = structuredClone(card)
  const group = db.cards.find((x) => x.deck === deck.id && x.group).group
  const replacement = {
    type: 'cloze',
    text: '{{c3::My revised explanation}}',
    together: false,
    note: '',
  }
  upsertNote(db, deck.id, group, replacement, null, makeCard)
  for (const c of catalog) assert.equal(addLessonCards(db, c, deck, [...all]), 0)
  assert.deepEqual(card, old)
  validateLearning(validate(JSON.parse(JSON.stringify(db))), catalog)
})

test('saving only one group and removing it allows explicit re-addition', () => {
  const c = catalog[0],
    db = starter(),
    deck = createDeck()
  unlock(db, c, 1)
  const [first, second] = availableNotes(db, c)
  assert.equal(addLessonCards(db, c, deck, ['bad-key']), 0)
  assert.equal(addLessonCards(db, c, deck, [first.key, first.key]), first.rows.length)
  assert.equal(availableNotes(db, c).find((n) => n.key === second.key).saved, undefined)
  db.cards = db.cards.filter((card) => card.deck !== deck.id)
  removeOrphans(db)
  assert.equal(addLessonCards(db, c, deck, [first.key]), first.rows.length)
  validate(db)
  const note = db.notes[db.cards.at(-1).group]
  note.sample = 'data:image/svg+xml,invalid'
  assert.throws(() => validate(db))
})
