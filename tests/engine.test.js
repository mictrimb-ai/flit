import test from 'node:test'
import assert from 'node:assert/strict'
import { makeCard, schedule, queue, compare, validate, due, cloze, day } from '../src/engine.js'
import { starter } from '../src/starter.js'
import { csv, readCards } from '../src/files.js'

const NOW = Date.UTC(2026, 10, 13, 18)
test('the sample collection is complete and restorable', () => {
  const db = validate(starter())
  assert.equal(db.decks.length, 4)
  assert.ok(db.cards.length >= 44)
  const c = db.cards[0]
  assert.equal(compare(' Mt. Fuji! ', c), 'Match')
  assert.equal(compare('Buenos dias', { a: 'Buenos días' }), 'Check accents')
  assert.equal(compare('I don’t know', c), 'Compare your answer')
  assert.deepEqual(validate(JSON.parse(JSON.stringify(db))), db)
})
test('a learning failure and a success lead to distinct intervals, including after JSON round trips', () => {
  const c = makeCard('x', 'Question', 'Answer')
  const opts = schedule(c, NOW)
  assert.equal(c.s, null)
  assert.deepEqual(
    opts.map((o) => o.reps),
    [1, 1, 1, 1],
  )
  assert.ok(opts[0].due < opts[1].due && opts[1].due < opts[2].due && opts[2].due < opts[3].due)
  c.s = opts[2]
  assert.equal(due(c, c.s.due - 1), false)
  assert.equal(due(c, c.s.due), true)
  const saved = JSON.parse(JSON.stringify(c))
  const again = schedule(saved, saved.s.due)
  assert.equal(again[0].lapses, 1)
  assert.ok(again[2].scheduled_days > c.s.scheduled_days)
  assert.equal(again[2].reps, 2)
  assert.deepEqual(again, schedule(c, c.s.due))
})
test('oldest due first then new, never future', () => {
  const db = starter()
  for (let i = 0; i < 3; i++) db.cards[i].s = schedule(db.cards[i], NOW)[2]
  const [newer, oldest, future, first, second] = db.cards
  newer.s.due = NOW - 10
  oldest.s.due = NOW - 20
  assert.deepEqual(queue([first, future, newer, second, oldest], NOW), [
    oldest.id,
    newer.id,
    first.id,
    second.id,
  ])
})
test('malformed backups are rejected before replacement', () => {
  for (const corrupt of [
    (db) => db.cards.push(db.cards[0]),
    (db) => db.decks.splice(0, 1),
    (db) => (db.cards[1].s = {}),
    (db) => (db.current = 'other'),
    (db) => (db.goal = -5),
    (db) => (db.logs = [{ id: '1', rating: 12, time: NOW, day: day() }]),
    (db) => (db.cards[1].id = '" onclick="foo()"'),
  ]) {
    const db = starter()
    corrupt(db)
    assert.throws(() => validate(db))
  }
})
test('cloze numbers generate siblings and group equal indices', () => {
  const cards = cloze('The {{c1::red::color}} and {{c1::green}} {{c2::apples}} are here.')
  assert.deepEqual(
    cards.map((c) => [c.q, c.a]),
    [
      ['The [color] and […] apples are here.', 'red · green'],
      ['The red and green […] are here.', 'apples'],
    ],
  )
})
test('CSV, tab and cloze imports accept multiline quoted fields and skip unusable rows', async () => {
  const original = [makeCard('d', 'What, exactly?', 'He said "Hi"', 'Try\nagain', 'More\ntext')]
  const result = await readCards(null, csv(original))
  assert.deepEqual(result.cards, [
    { q: original[0].q, a: original[0].a, h: original[0].h, note: original[0].note },
  ])
  const tsv = await readCards(
    null,
    '#separator:tab\n#html:false\nQuestion\tAnswer\nOne\tUno\nMissing\t\nA {{c1::term}}\tExtra',
  )
  assert.equal(tsv.skipped, 1)
  assert.equal(tsv.cards[1].a, 'term')
  assert.equal(tsv.cards[1].note, 'Extra')
  await assert.rejects(readCards(null, 'some random sentence'), /No cards/)
})
