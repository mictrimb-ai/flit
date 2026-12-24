import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { validate } from '../src/engine.js'
import { complete, answer } from './levels-fixture.js'
import { allCourses, catalog } from '../src/learn/catalog.js'
import { begin, track, validateLearning } from '../src/learn/state.js'
import { courseDeck } from '../src/learn/decks.js'
import { addLessonCards, availableNotes, suggestions } from '../src/learn/recall.js'
import { recallSamples, recallImage } from '../src/learn/recall-art.js'

test('each missed skill recommends a prompt from its lesson, and every diagram is in the catalogue', () => {
  const db = starter(),
    samples = new Set(),
    ids = new Set()
  let skills = 0,
    prompts = 0
  for (const c of allCourses) {
    complete(db, c)
    assert.deepEqual(suggestions(db, c), [])
    for (const lesson of c.lessons) {
      for (const key of lesson.skills) {
        const run = begin(db, c, -1, 'practice', [key])
        assert.deepEqual(suggestions(db, c), [])
        answer(db, c, false)
        const items = suggestions(db, c)
        assert.equal(items.length, 1, c.id + '/' + key)
        assert.equal(items[0].lesson.id, lesson.id)
        assert.equal(items[0].reasons[0].key, key)
        assert.equal(items[0].reasons[0].rating, 1)
        assert.equal(run.stage, 'report')
        skills++
      }
    }
    const notes = availableNotes(db, c)
    if (c.base) assert.equal(notes.filter((n) => n.note.type === 'image').length, 1)
    for (const { key, note, rows } of notes) {
      assert.ok(!ids.has(key))
      ids.add(key)
      assert.ok(rows.every((r) => r.a && r.q && r.note))
      prompts += rows.length
      if (note.type !== 'image') continue
      samples.add(note.sample)
      const svg = decodeURIComponent(recallImage(note.sample).split(',')[1])
      for (const r of rows) assert.ok(svg.includes('>' + r.a + '<'))
      for (const [i, a] of note.masks.entries())
        for (const b of note.masks.slice(i + 1)) {
          assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y)
        }
    }
    const deck = courseDeck(db, c),
      keys = notes.map((n) => n.key)
    assert.equal(addLessonCards(db, c, deck, keys), notes.flatMap((n) => n.rows).length)
    assert.deepEqual(suggestions(db, c), [])
    assert.equal(addLessonCards(db, c, deck, keys), 0)
  }
  assert.equal(prompts, 153)
  assert.equal(skills, 126)
  assert.equal(samples.size, 11)
  assert.deepEqual(samples, new Set(recallSamples))
  const restored = validate(JSON.parse(JSON.stringify(db)))
  validateLearning(restored, allCourses)
  assert.equal(restored.cards.length, 153 + 54)
})

test('skip earned results, prefer misses, group two related skills and never recommend a saved source', () => {
  const c = catalog[0],
    db = complete(starter(), c)
  const keys = ['change', 'read', 'solve', 'equal', 'fixed', 'total', 'recover']
  const r = begin(db, c, -1, 'practice', keys)
  for (const key of keys) {
    const assisted = ['read', 'solve', 'equal'].includes(key)
    r.hint = assisted
    answer(db, c, assisted || key === 'change')
  }
  const saved = structuredClone(db)
  const items = suggestions(db, c)
  assert.deepEqual(
    items.map((item) => item.reasons.map((r) => r.key)),
    [['fixed', 'total'], ['recover'], ['read']],
  )
  assert.equal(items[2].reasons[0].rating, 2)
  assert.deepEqual(db, saved)
  assert.equal(addLessonCards(db, c, courseDeck(db, c), [items[0].key]), 3)
  assert.ok(suggestions(db, c).every((item) => item.key !== items[0].key))
  assert.deepEqual(track(db, c).run, track(saved, c).run)
  assert.deepEqual(db.logs, saved.logs)
  begin(db, c, -1, 'practice', ['fixed'])
  answer(db, c, true)
  assert.deepEqual(suggestions(db, c), [])
})
