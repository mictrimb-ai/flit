import test from 'node:test'
import assert from 'node:assert/strict'
import { diagramNote, recallSamples } from '../src/learn/recall-art.js'
import { plantNote } from '../src/diagrams.js'
import { noteRows } from '../src/notes.js'
import { imageQuestion, textVersion } from '../src/image-text.js'

test('every original diagram and plant example supplies a different question for each box', () => {
  const seen = new Set()
  for (const note of [plantNote(), ...recallSamples.map(diagramNote)]) {
    for (const m of note.masks) {
      const prompt = imageQuestion(note, m.key)
      assert.ok(prompt.length > 40 && prompt.endsWith('?'), note.sample + '/' + m.key)
      assert.ok(!seen.has(prompt))
      seen.add(prompt)
      const earlier = structuredClone(note)
      earlier.masks.reverse()
      assert.equal(imageQuestion(earlier, m.key), prompt)
    }
  }
  assert.equal(seen.size, 31)
})
test('the text version is optional and escaped and can be edited without changing the answer', () => {
  const n = diagramNote('window'),
    first = n.masks[0]
  const original = noteRows(n)
  assert.match(textVersion(imageQuestion(n, first.key)), /x &lt; 7/)
  first.textPrompt = '  <script>what?</script>  '
  assert.equal(imageQuestion(n, first.key), '<script>what?</script>')
  assert.ok(textVersion(imageQuestion(n, first.key)).includes('&lt;script&gt;'))
  assert.deepEqual(noteRows(n), original)
  first.textPrompt = ''
  assert.equal(textVersion(imageQuestion(n, first.key)), '')
  for (const value of [54, {}, 'x'.repeat(2001)]) {
    first.textPrompt = value
    assert.throws(() => noteRows(n))
  }
})
