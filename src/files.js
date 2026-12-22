import Papa from 'papaparse'
import { makeCard, uid } from './engine.js'
import { noteRows } from './notes.js'
// Import only complete groups as linked notes. A skipped duplicate must not
// reappear when the learner edits a remaining card.
export function appendRows(db, deck, rows) {
  const groups = new Map()
  for (const r of rows)
    if (r.source) {
      const g = groups.get(r.source) || { id: uid(), count: 0 }
      g.count++
      groups.set(r.source, g)
    }
  db.notes ??= {}
  for (const r of rows) {
    const c = makeCard(deck, r.q, r.a, r.h, r.note)
    const g = groups.get(r.source)
    if (g && g.count === r.siblings) {
      db.notes[g.id] = r.source
      c.group = g.id
      c.member = r.member
    }
    db.cards.push(c)
  }
}
export function download(name, data, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.download = name
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 12000)
}
export function csv(cards) {
  return (
    '\ufeff' +
    Papa.unparse([['Front', 'Back', 'Hint', 'Notes'], ...cards.map((c) => [c.q, c.a, c.h, c.note])], {
      escapeFormulae: true,
    })
  )
}
function strip(text) {
  const box = document.createElement('template')
  box.innerHTML = text.replace(/<br\s*\/?>|<\/(?:div|p|li|tr)>/gi, '\n')
  box.content.querySelectorAll('script,style,noscript').forEach((n) => n.remove())
  return box.content.textContent.replace(/\[sound:[^\]]*\]/gi, '').trim()
}
function collection(buffer) {
  return new Promise((resolve, reject) => {
    const src = URL.createObjectURL(new Blob([IMPORT_WORKER], { type: 'text/javascript' }))
    const worker = new Worker(src)
    function finish(err, rows) {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(src)
      if (err) reject(Error(err))
      else resolve(rows)
    }
    const timer = setTimeout(() => finish('Import timed out. Try exporting a smaller deck.'), 30000)
    worker.onerror = () => finish('Cannot open this package in this browser. Try a text export.')
    worker.onmessage = (e) => finish(e.data.error, e.data.rows)
    worker.postMessage(buffer, [buffer])
  })
}
export async function readCards(file, text) {
  const apkg = /\.apkg$/i.test(file?.name || '')
  if (file?.size > (apkg ? 100 : 8) * 1024 * 1024)
    throw Error('File too large. Split this deck into smaller files.')
  let rows,
    html = apkg,
    anki = apkg
  if (apkg) rows = await collection(await file.arrayBuffer())
  else {
    const input = (file ? await file.text() : text).replace(/^\ufeff/, '')
    let separator = ''
    const body = input.replace(/^(?:#[\w -]+:[^\n]*\n)+/i, (headers) => {
      anki = true
      html = /#html:true/i.test(headers)
      separator =
        { tab: '\t', comma: ',', pipe: '|', semicolon: ';' }[
          headers.match(/#separator:(\w+)/i)?.[1]?.toLowerCase()
        ] || ''
      return ''
    })
    const parsed = Papa.parse(body, { delimiter: separator, skipEmptyLines: 'greedy' })
    if (parsed.errors.some((e) => e.type === 'Quotes'))
      throw Error('One of the quoted fields is incomplete. Please check the file.')
    rows = parsed.data
    if (
      /^(question|front|term)$/i.test(rows[0]?.[0].trim()) &&
      /^(answer|back|definition)$/i.test(rows[0]?.[1]?.trim())
    )
      rows.shift()
  }
  if (rows.length > 10000) throw Error('Import up to 10,000 notes at a time.')
  const cards = []
  let skipped = 0
  for (const row of rows) {
    const [q = '', a = '', h = '', note = ''] = row.slice(0, 4).map((t) => (html ? strip(t) : t.trim()))
    if (/\{\{c\d+::/i.test(q)) {
      const source = { type: 'cloze', text: q, note: a, together: false }
      try {
        const gaps = noteRows(source)
        for (const g of gaps) cards.push({ ...g, source, siblings: gaps.length })
      } catch {
        skipped++
      }
    } else if (q && a) cards.push({ q, a, h: anki ? '' : h, note: anki ? '' : note })
    else skipped++
    if (cards.length > 10000)
      throw Error('Too many cards after expanding blanks. Split this collection first.')
  }
  if (!cards.length)
    throw Error('No cards found. Separate each question from its answer with a tab or comma.')
  return { cards, skipped }
}
