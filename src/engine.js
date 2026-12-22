import { fsrs, createEmptyCard } from 'ts-fsrs'
const scheduler = fsrs({
  enable_fuzz: false,
  request_retention: 0.9,
  learning_steps: ['1m'],
  relearning_steps: ['1m'],
})
export const uid = () => crypto.getRandomValues(new Uint32Array(3)).join('-')
export const day = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function dateOffset(n) {
  const date = new Date()
  date.setDate(date.getDate() + n)
  return date
}
export const due = (c, now = Date.now()) => !c.s || c.s.due <= now
export const inDeck = (db, id) => db.cards.filter((c) => c.deck === id)
export function queue(cards, now = Date.now()) {
  return cards
    .filter((c) => due(c, now))
    .sort((a, b) => (a.s?.due ?? Infinity) - (b.s?.due ?? Infinity))
    .map((c) => c.id)
}
export function schedule(c, now = Date.now()) {
  const date = new Date(now)
  const card = c.s
    ? { ...c.s, due: new Date(c.s.due), last_review: new Date(c.s.last_review) }
    : createEmptyCard(date)
  const choices = scheduler.repeat(card, date)
  return [1, 2, 3, 4].map((i) => {
    const s = choices[i].card
    return { ...s, due: +s.due, last_review: +s.last_review }
  })
}
export function delayText(ms) {
  if (ms <= 0) return 'Now'
  if (ms < 60000) return '<1 min'
  if (ms < 3600000) return Math.ceil(ms / 60000) + ' min'
  if (ms < 86400000) return Math.round(ms / 3600000) + ' hr'
  const days = Math.round(ms / 86400000)
  return days + ' day' + (days === 1 ? '' : 's')
}
export const weak = (c) => c.last === 1 || c.last === 2
export const normalize = (s) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
export function compare(text, c) {
  const acceptable = [c.a, ...(c.alt || [])]
  if (acceptable.some((a) => normalize(a) === normalize(text))) return 'Match'
  const fold = (s) => normalize(s).normalize('NFD').replace(/\p{M}/gu, '')
  if (acceptable.some((a) => fold(a) === fold(text))) return 'Check accents'
  return 'Compare your answer'
}
export function makeCard(deck, q, a, h = '', note = '', art = '') {
  return { id: uid(), deck, q, a, h, note, art, star: false, s: null, last: 0 }
}
export function cloze(text, extra = '') {
  const rex = /\{\{c(\d+)::(.*?)\}\}/gis
  const indexes = new Set([...text.matchAll(rex)].map((m) => m[1]))
  return [...indexes].map((n) => {
    const answers = []
    const q = text.replace(rex, (_, id, part) => {
      const [answer, hint] = part.split('::')
      if (n !== id) return answer
      answers.push(answer.trim())
      return '[' + (hint || '…') + ']'
    })
    return { q, a: answers.join(' · '), h: '', note: extra }
  })
}
export const deckStyles = ['globe', 'sun', 'leaf', 'palette', 'moon', 'star', 'book', 'music']
export function validate(db) {
  const fail = () => {
    throw Error('Invalid or incomplete Flit backup. Your current collection has been kept.')
  }
  const str = (s) => typeof s === 'string',
    id = (s) => str(s) && /^[A-Za-z0-9_-]{1,120}$/.test(s)
  if (
    !db ||
    db.version !== 1 ||
    ![db.cards, db.decks, db.logs].every(Array.isArray) ||
    !Number.isInteger(db.goal) ||
    db.goal < 1 ||
    db.goal > 9999 ||
    !['flip', 'type'].includes(db.mode)
  )
    fail()
  const decks = new Set(),
    cards = new Set()
  for (const d of db.decks) {
    if (
      !d ||
      !id(d.id) ||
      decks.has(d.id) ||
      !str(d.name) ||
      !d.name.trim() ||
      !deckStyles.includes(d.style)
    )
      fail()
    decks.add(d.id)
  }
  if (db.decks.length && !decks.has(db.current)) fail()
  for (const c of db.cards) {
    if (
      !c ||
      !id(c.id) ||
      cards.has(c.id) ||
      !decks.has(c.deck) ||
      ![c.q, c.a, c.h, c.note, c.art].every(str) ||
      !c.q.trim() ||
      !c.a.trim() ||
      !Number.isInteger(c.last) ||
      c.last < 0 ||
      c.last > 4 ||
      typeof c.star !== 'boolean' ||
      (c.alt && (!Array.isArray(c.alt) || !c.alt.every(str)))
    )
      fail()
    if (c.s !== null) {
      const s = c.s
      if (
        !s ||
        ![
          'stability',
          'difficulty',
          'scheduled_days',
          'reps',
          'lapses',
          'learning_steps',
          'state',
          'due',
          'last_review',
        ].every((k) => Number.isFinite(s[k]) && s[k] >= 0) ||
        ![1, 2, 3].includes(s.state) ||
        s.due > 8.64e15 ||
        s.last_review > 8.64e15 ||
        s.difficulty > 10 ||
        s.stability <= 0 ||
        s.stability > 1e6
      )
        fail()
    }
    cards.add(c.id)
  }
  for (const l of db.logs)
    if (
      !l ||
      !id(l.id) ||
      !str(l.day) ||
      !/^\d{4}-\d\d-\d\d$/.test(l.day) ||
      !Number.isFinite(l.time) ||
      ![1, 2, 3, 4].includes(l.rating)
    )
      fail()
  return db
}
