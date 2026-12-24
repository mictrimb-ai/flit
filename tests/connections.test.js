import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, levelsFor } from '../src/learn/catalog.js'
import { starter } from '../src/starter.js'
import { courseNetwork, network } from '../src/learn/course-network.js'
import { track } from '../src/learn/state.js'
import { saveExplanation, removeExplanation, copiedCard } from '../src/learn/connections.js'
import { readBackup, inventory } from '../src/backup.js'
import { complete } from './levels-fixture.js'
const [rail, middle] = levelsFor(catalog[0])
const a = 'rail/fixed',
  b = 'rail/diagnose',
  c = 'rail-intermediate/slope'
const roundtrip = (db) => readBackup(JSON.stringify(db))

test('connections work in both directions, preserve authored reasons and keep card copies independent', () => {
  const db = complete(complete(starter(), rail), middle)
  const t = track(db, rail)
  const g = courseNetwork(db, rail)
  const before = structuredClone(db)
  const text = 'Subtract the sign-up fee before finding a cost per ride.'
  const local = () => network(rail, t, db)
  const n = local().edges.length
  assert.ok(!g.edges.some((e) => [e.a, e.b].includes(a) && [e.a, e.b].includes(b)))
  assert.throws(() => saveExplanation(db, g, a, a, text, true))
  assert.throws(() => saveExplanation(db, g, a, b, '  ', true))
  assert.deepEqual(db, before)
  saveExplanation(db, g, a, b, text)
  assert.equal(local().edges.length, n + 1)
  assert.equal(db.cards.length, before.cards.length)
  saveExplanation(db, courseNetwork(db, rail), b, a, text, true)
  const copy = copiedCard(db, b, a)
  assert.equal(copy.a, text)
  assert.equal(copy.deck, t.deckId)
  copy.a = 'My edited version'
  saveExplanation(db, courseNetwork(db, rail), a, b, 'Updated', true)
  assert.equal(copiedCard(db, a, b).a, 'My edited version')
  assert.equal(inventory(db)['Personal connections'], 1)
  assert.equal(db.cards.length, before.cards.length + 1)
  saveExplanation(db, g, c, 'rail/change', 'A constant rate is a slope.')
  const authored = courseNetwork(db, middle).edges.find(
    (e) => e.personal === 'A constant rate is a slope.',
  )
  assert.ok(authored.bridge && authored.reason)
  assert.equal(local().edges.length, n + 1)
  assert.deepEqual(roundtrip(db), db)
  removeExplanation(db, a, b)
  removeExplanation(db, c, 'rail/change')
  assert.deepEqual(courseNetwork(db, rail), g)
  assert.equal(copiedCard(db, a, b).a, 'My edited version')
  assert.deepEqual(db.learning.tracks, before.learning.tracks)
  assert.deepEqual(db.logs, before.logs)
})
test('restore rejects unseen, cross-subject, self, duplicate and malformed connections', () => {
  const db = complete(complete(starter(), rail), catalog[1])
  for (const connections of [
    null,
    {},
    [null],
    [{}],
    [{ a, b: a, text: 'Me' }],
    [{ a, b: c, text: 'Unseen' }],
    [{ a, b: 'market/whole', text: 'Other subject' }],
    [{ a, b, text: ' ' }],
    [{ a, b, text: 'x'.repeat(601) }],
    [
      { a, b, text: 'OK' },
      { a: b, b: a, text: 'Duplicate' },
    ],
    [{ a, b: 'rail/__proto__', text: 'Unknown' }],
  ]) {
    db.learning.connections = connections
    assert.throws(() => roundtrip(db), /course progress/)
  }
  delete db.learning.connections
  assert.deepEqual(roundtrip(db), db)
})
