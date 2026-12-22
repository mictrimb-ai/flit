import test from 'node:test'
import assert from 'node:assert/strict'
import { validate, makeCard, uid, schedule } from '../src/engine.js'
import { upsertNote, noteRows, removeOrphans } from '../src/notes.js'
import { plantNote } from '../src/diagrams.js'
import { starter } from '../src/starter.js'
test('blanks can be recalled separately and together', () => {
  const n = {
    type: 'cloze',
    text: 'In {{c1::Paris}}, {{c1::France}}, people speak {{c2::French::language}}.',
    note: '',
    together: true,
  }
  const rows = noteRows(n)
  assert.equal(rows.length, 3)
  assert.deepEqual(
    rows.map((r) => r.a),
    ['Paris · France', 'French', 'Paris · France · French'],
  )
  assert.equal(rows[2].q, 'In […], […], people speak [language].')
  assert.throws(() => noteRows({ ...n, text: 'A {{c3::}} blank' }))
  assert.throws(() => noteRows({ ...n, text: 'An {{c1::open {{c2::blank}}' }))
})
test('edits respect individual review history and discard removed masks', () => {
  const db = starter(),
    group = uid(),
    note = plantNote()
  const c = upsertNote(db, db.current, group, note, null, makeCard)
  c[1].s = schedule(c[1])[2]
  c[1].star = true
  const next = structuredClone(note)
  next.masks.splice(0, 1)
  const later = upsertNote(db, db.current, group, next, null, makeCard)
  assert.equal(later.length, 3)
  assert.equal(later[0].id, c[1].id)
  assert.deepEqual(later[0].s, c[1].s)
  assert.ok(later[0].star)
  assert.equal(
    db.cards.some((v) => v.id === c[0].id),
    false,
  )
  assert.ok(validate(db))
  db.cards = db.cards.filter((c) => c.group !== group)
  removeOrphans(db)
  assert.equal(db.notes[group], undefined)
})
test('do not accept malformed image and mask backups', () => {
  const db = starter()
  const c = db.cards.find((c) => db.notes[c.group]?.type === 'image')
  const copy = structuredClone(db)
  copy.notes[c.group].masks[0].x = 2
  assert.throws(() => validate(copy))
  db.notes[c.group].sample = ''
  db.images[c.group] = 'https://example.org/image.png'
  assert.throws(() => validate(db))
})

test('a text import preserves a complete cloze family as an editable note', async () => {
  const { readCards, appendRows } = await import('../src/files.js')
  const { cards } = await readCards(null, 'A {{c1::secret}} {{c2::message}}\tExtra')
  const db = starter()
  appendRows(db, db.current, cards)
  validate(db)
  assert.equal(db.notes[db.cards.at(-1).group].type, 'cloze')
  assert.equal(db.cards.at(-2).group, db.cards.at(-1).group)
  appendRows(db, db.current, cards.slice(1))
  assert.equal(db.cards.at(-1).group, undefined)
  validate(db)
})
