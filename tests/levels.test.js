import test from 'node:test'
import assert from 'node:assert/strict'
import { starter } from '../src/starter.js'
import { validate } from '../src/engine.js'
import { track, begin, progress, validateLearning } from '../src/learn/state.js'
import { catalog, allCourses, levelsFor, preferred } from '../src/learn/catalog.js'
import { unlocked, milestones } from '../src/learn/advancement.js'
import { availableNotes, addLessonCards } from '../src/learn/recall.js'
import { courseDeck } from '../src/learn/decks.js'
import { pretty, check } from '../src/learn/answers.js'
import { modelBody } from '../src/learn/lesson.js'
import { network } from '../src/learn/mind.js'
import { complete, answer } from './levels-fixture.js'

test('each subject keeps its original ID, advances on breadth and never loses an earned level', () => {
  assert.equal(allCourses.length, 9)
  for (const subject of catalog) {
    const db = starter()
    const [c, m, h] = levelsFor(subject)
    assert.equal(c, subject)
    assert.deepEqual([c.level, m.level, h.level], ['Beginner', 'Intermediate', 'Hard'])
    assert.throws(() => begin(db, m, 0), /previous level/)
    assert.throws(() => progress(db, h), /previous level/)
    complete(db, c, 15, 5)
    assert.equal(unlocked(db, m), false)
    assert.equal(milestones(db, c).independent, 15)
    assert.throws(() => begin(db, m, 0))
    const fresh = complete(starter(), c, 11)
    assert.equal(unlocked(fresh, m), false)
    const known = c.lessons[0].skills[0]
    const drill = (key) => begin(fresh, c, -1, 'practice', [key])
    drill(known)
    answer(fresh, c)
    assert.equal(unlocked(fresh, m), false)
    const k = milestones(fresh, c).remaining[0]
    drill(k)
    answer(fresh, c)
    assert.equal(unlocked(fresh, m), true)
    drill(k)
    answer(fresh, c, false)
    assert.equal(track(fresh, c).skills[k].last, 1)
    assert.equal(unlocked(fresh, m), true)
    complete(fresh, m, 7)
    assert.equal(unlocked(fresh, h), false)
    begin(fresh, m, -1, 'practice', [milestones(fresh, m).remaining[0]])
    answer(fresh, m)
    assert.equal(unlocked(fresh, h), true)
    progress(fresh, h)
    assert.equal(preferred(fresh, c), h)
    assert.equal(fresh.decks.length, 2)
    validateLearning(fresh, allCourses)
    const corrupted = structuredClone(fresh)
    delete corrupted.learning.tracks[c.id].done[c.lessons[0].id]
    assert.throws(() => validateLearning(corrupted, allCourses))
    const cross = structuredClone(fresh)
    cross.learning.levels[c.id] = catalog.find((l) => l !== c).id
    assert.throws(() => validateLearning(cross, allCourses))
    const previous = structuredClone(db)
    delete previous.learning.levels
    validateLearning(previous, allCourses)
    assert.equal(preferred(previous, c), c)
  }
})
test('all nine schedules and decks survive a round trip with level-specific clozes and no duplicate IDs', () => {
  const db = starter()
  const keys = new Set(),
    cards = new Set()
  for (const c of allCourses) {
    const deckCount = db.decks.length
    const t = progress(db, c)
    assert.equal(db.decks.length, deckCount)
    complete(db, c)
    const deck = courseDeck(db, c)
    assert.equal(deck.name, c.title + ' · ' + c.level)
    const core = db.cards.filter((card) => card.deck === deck.id)
    assert.equal(core.length, 6)
    for (const card of core) {
      assert.ok(card.q && card.a && card.note)
      cards.add(card.q)
    }
    assert.equal(network(c, t).nodes.length, Object.keys(c.skills).length)
    for (const key of Object.keys(c.skills)) {
      assert.ok(t.skills[key].s.due > 0)
      keys.add(c.id + '-' + key)
    }
    if (c.base) {
      const notes = availableNotes(db, c).filter((n) => n.key.endsWith('-rule'))
      assert.equal(notes.length, 6)
      assert.ok(notes.every((n) => n.note.type === 'cloze' && n.rows.length === 1))
      assert.equal(
        addLessonCards(
          db,
          c,
          deck,
          notes.map((n) => n.key),
        ),
        6,
      )
      assert.equal(
        addLessonCards(
          db,
          c,
          deck,
          notes.map((n) => n.key),
        ),
        0,
      )
    }
    validateLearning(db, allCourses)
  }
  assert.equal(keys.size, 126)
  assert.equal(cards.size, 54)
  assert.equal(db.logs.length, 126)
  assert.equal(new Set(db.logs.map((l) => l.id)).size, 126)
  assert.equal(db.decks.length, 9)
  assert.equal(db.cards.length, 90)
  const after = JSON.parse(JSON.stringify(db))
  validate(after)
  validateLearning(after, allCourses)
  assert.deepEqual(after, db)
})
test('worked examples are distinct from the first problem, and each new skill has multiple questions and answers', () => {
  const labels = new Set()
  for (const c of allCourses.filter((c) => c.base)) {
    assert.equal(c.lessons.length, 6)
    assert.equal(Object.keys(c.skills).length, 12)
    for (const lesson of c.lessons) {
      assert.ok(lesson.lead && lesson.teaser && lesson.instruction && lesson.insight)
      assert.ok(!labels.has(lesson.title))
      labels.add(lesson.title)
      assert.notEqual(lesson.example.body, c.skills[lesson.skills[0]].make(0).body)
      for (let v = 0; v <= 3; v++) {
        const html = modelBody(lesson, { model: { v } })
        assert.doesNotMatch(html, /undefined|NaN|Infinity|\[object Object\]/)
        assert.equal(html.includes('worked-answer'), v >= 2)
      }
    }
    for (const [key, skill] of Object.entries(c.skills)) {
      const bodies = new Set(),
        answers = new Set()
      for (let seed = 0; seed < 100; seed++) {
        const q = skill.make(seed)
        assert.ok(q.body && q.hint && q.steps.length >= 2 && q.fields.length && q.why)
        assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|Infinity/)
        assert.deepEqual(skill.make(seed), q)
        bodies.add(q.body)
        answers.add(q.fields.map(pretty).join('|'))
        for (const f of q.fields) {
          assert.ok(f.label)
          assert.equal(check(f, pretty(f)).ok, true, c.id + ' ' + key + ' ' + pretty(f))
          if (f.type === 'number') {
            assert.equal(check(f, String(f.target + 37)).ok, false)
            if (!f.unit && c.base === 'festival')
              assert.ok((f.target >= 0 && f.target <= 1) || key === 'pairs' || key === 'joint')
          }
        }
      }
      assert.ok(bodies.size >= 4 && answers.size >= 4, key)
    }
  }
})
