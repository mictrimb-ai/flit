import test from 'node:test'
import assert from 'node:assert/strict'
import { sample } from './quick-fixture.js'
import { starter } from '../src/starter.js'
import { begin } from '../src/learn/state.js'
import { catalog } from '../src/learn/catalog.js'
import { readBackup, inventory, previewBackup } from '../src/backup.js'

test('preview distinguishes lessons, unfinished work and card counts without editing either copy', () => {
  const before = sample(),
    next = starter()
  begin(before, catalog[0], 1).scratch = 'Unfinished'
  const originals = structuredClone([before, next])
  assert.equal(inventory(before)['Open rounds'], 1)
  assert.equal(inventory(before)['Lessons finished'], 1)
  assert.equal(inventory(before)['Cards'], before.cards.length)
  const html = previewBackup(before, next, '<i>card</i>.json', true)
  assert.match(html, /&lt;i&gt;/)
  assert.match(html, /absent/)
  assert.match(html, /replaces the previous restore point/)
  assert.deepEqual([before, next], originals)
  assert.deepEqual(readBackup(JSON.stringify(before)), JSON.parse(JSON.stringify(before)))
})
test('invalid JSON and partial progress are refused before opening a comparison', () => {
  assert.throws(() => readBackup('{'), /valid JSON/)
  assert.throws(() => readBackup('null'), /incomplete Flit/)
  const corrupt = sample()
  corrupt.learning.tracks.rail.skills.fixed.seen = -1
  assert.throws(() => readBackup(JSON.stringify(corrupt)), /course progress/)
})
