import { recallSamples } from './learn/recall-art.js'
// A note is the authoring source. Each prompt it generates has its own FSRS state.
export const idString = (s) =>
  typeof s === 'string' && /^[\w-]{1,120}$/.test(s) && !Object.hasOwn(Object.prototype, s)
const validRect = (m) =>
  [m.x, m.y, m.w, m.h].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
  m.w > 0 &&
  m.h > 0 &&
  m.x + m.w <= 1.000001 &&
  m.y + m.h <= 1.000001

export function blanks(text) {
  const re = /\{\{c([1-9]\d*)::([^{}]*?)\}\}/gi
  const chunks = []
  let pos = 0
  for (const m of text.matchAll(re)) {
    if (pos < m.index) chunks.push({ value: text.slice(pos, m.index) })
    const [value, ...rest] = m[2].split('::')
    chunks.push({ key: m[1], value: value.trim(), hint: rest.join('::').trim() })
    pos = m.index + m[0].length
  }
  if (pos < text.length) chunks.push({ value: text.slice(pos) })
  return chunks
}
export function cloze(text, note = '', together = false) {
  if (!text.includes('{{')) return []
  const chunks = blanks(text)
  const keys = [...new Set(chunks.filter((b) => b.key).map((b) => b.key))]
  if (keys.length > 64 || keys.length * text.length > 500000)
    throw Error('Split this long cloze into a few shorter notes.')
  if (together && keys.length > 1) keys.push('all')
  return keys.map((key) => {
    const answers = []
    const q = chunks
      .map((c) => {
        if (!c.key || !(c.key === key || key === 'all')) return c.value
        answers.push(c.value)
        return '[' + (c.hint || '…') + ']'
      })
      .join('')
    return { q, a: answers.join(' · '), h: '', note, member: key }
  })
}
export function noteRows(n) {
  if (!n || typeof n.note !== 'string') throw Error('Missing explanation field.')
  if (n.type === 'cloze') {
    if (typeof n.text !== 'string' || !n.text.trim() || typeof n.together !== 'boolean')
      throw Error('Select the text you want to hide, then click “Hide selection”.')
    const chunks = blanks(n.text)
    if (
      !chunks.some((c) => c.key) ||
      chunks.some((c) => !c.value || (!c.key && /(\{\{c|\}\})/i.test(c.value)))
    )
      throw Error(
        'Check the blanks. Each needs an answer like {{c1::Madrid}}. Nested blanks are unsupported.',
      )
    return cloze(n.text, n.note, n.together)
  }
  if (
    n.type !== 'image' ||
    !Array.isArray(n.masks) ||
    !n.masks.length ||
    n.masks.length > 50 ||
    typeof n.hideAll !== 'boolean' ||
    typeof n.prompt !== 'string' ||
    !n.prompt.trim() ||
    !['cell', '', ...recallSamples].includes(n.sample)
  )
    throw Error('Choose an image, write a prompt and draw a box around each answer.')
  const keys = new Set()
  return n.masks.map((m, i) => {
    if (!m || !idString(m.key) || keys.has(m.key) || !validRect(m))
      throw Error('Check mask ' + (i + 1) + '. Each box must fit inside the image.')
    keys.add(m.key)
    if (
      typeof m.label !== 'string' ||
      !m.label.trim() ||
      typeof m.hint !== 'string' ||
      (m.textPrompt !== undefined && (typeof m.textPrompt !== 'string' || m.textPrompt.length > 2000)) ||
      (m.explanation != null && typeof m.explanation !== 'string')
    )
      throw Error('Enter the answer for box ' + (i + 1) + '.')
    return {
      q: n.prompt,
      a: m.label.trim(),
      h: m.hint,
      note: [m.explanation, n.note].filter(Boolean).join('\n\n'),
      member: m.key,
    }
  })
}
export function validateNotes(db) {
  const images = db.images || {},
    notes = db.notes || {}
  if (
    typeof notes !== 'object' ||
    typeof images !== 'object' ||
    Array.isArray(images) ||
    Array.isArray(notes)
  )
    throw Error('Invalid notes.')
  for (const [id, data] of Object.entries(images)) {
    if (
      !idString(id) ||
      notes[id]?.type !== 'image' ||
      notes[id].sample ||
      typeof data !== 'string' ||
      !/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(data)
    )
      throw Error('Invalid image in backup.')
  }
  const groups = new Map()
  for (const [id, n] of Object.entries(notes)) {
    if (!idString(id) || !n || (n.type === 'image' && !n.sample && !Object.hasOwn(images, id)))
      throw Error('Missing diagram.')
    const rows = noteRows(n)
    groups.set(id, { expected: new Map(rows.map((r) => [r.member, r])) })
  }
  for (const c of db.cards) {
    if (c.group === undefined) continue
    const g = groups.get(c.group),
      expected = g?.expected.get(c.member)
    if (!expected || expected.q !== c.q || expected.a !== c.a || (g.deck && g.deck !== c.deck))
      throw Error('A linked card is inconsistent with its note.')
    g.deck = c.deck
    g.expected.delete(c.member)
  }
  if ([...groups.values()].some((g) => g.expected.size)) throw Error('Incomplete note in backup.')
}
export function removeOrphans(db) {
  const used = new Set(db.cards.map((c) => c.group))
  for (const k of Object.keys(db.notes || {})) {
    if (!used.has(k)) {
      delete db.notes[k]
      if (db.images) delete db.images[k]
    }
  }
}
export function upsertNote(db, deck, group, n, image, newCard) {
  const rows = noteRows(n)
  if (n.type === 'image' && !n.sample && !image) throw Error('Choose an image before saving.')
  db.notes ??= {}
  db.images ??= {}
  const prior = db.cards.filter((c) => c.group === group)
  const old = new Map(prior.map((c) => [c.member, c]))
  const next = rows.map((row) => {
    const existing = old.get(row.member)
    return { ...(existing || newCard(deck, row.q, row.a)), ...row, deck, group }
  })
  const index = prior.length ? db.cards.indexOf(prior[0]) : db.cards.length
  // Preserve the schedule and bookmarks of unchanged sibling positions.
  if (prior.length) db.cards = db.cards.filter((c) => c.group !== group)
  db.cards.splice(index, 0, ...next)
  if (db.notes[group]?.courseSource) n.courseSource = db.notes[group].courseSource
  db.notes[group] = n
  if (n.type === 'image' && !n.sample) db.images[group] = image
  else delete db.images[group]
  return next
}
