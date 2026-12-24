import { validate } from './engine.js'
import { validateLearning } from './learn/state.js'
import { allCourses as catalog } from './learn/catalog.js'
import { btn, buttons, e, count } from './ui.js'
export function readBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw Error(
      'This file is not valid JSON. Choose a complete Flit backup. Your collection is unchanged.',
    )
  }
  validate(data)
  validateLearning(data, catalog)
  return data
}
export function inventory(db) {
  const classes = Object.values(db.learning?.tracks || {})
  const trips = Object.values(db.learning?.trips || {})
  const total = (tracks, key) => tracks.reduce((n, t) => n + Object.keys(t[key]).length, 0)
  return {
    Decks: db.decks.length,
    Cards: db.cards.length,
    'Uploaded images': Object.keys(db.images || {}).length,
    'Personal connections': db.learning?.connections?.length ?? 0,
    'Lessons finished': total(classes, 'done'),
    'Field decisions tried': total(trips, 'skills'),
    'Reviews logged': db.logs.length,
    'Open rounds': [...classes, ...trips].filter((t) => t.run && t.run.stage !== 'report').length,
  }
}
export function previewBackup(current, incoming, name, hasPoint) {
  const local = inventory(current),
    file = inventory(incoming)
  const rows = Object.keys(local)
    .map((key) => `<tr><th scope="row">${key}</th><td>${local[key]}</td><td>${file[key]}</td></tr>`)
    .join('')
  const retained = new Set(incoming.cards.map((c) => c.id))
  const missing = current.cards.filter((c) => !retained.has(c.id)).length
  const changed = Object.keys(file).some((key) => file[key] < local[key])
  const caution =
    missing && missing === current.cards.length
      ? 'All current card records are absent. Matching questions can have separate histories. '
      : missing
        ? e(count(missing, 'card record')) + (missing === 1 ? ' is' : ' are') + ' absent from the file. '
        : changed
          ? 'Some totals will decrease. '
          : ''
  return `<div class="backup-compare"><p>${e(name)}</p>
 <table aria-label="Collection comparison"><thead><tr><th scope="col">Contents</th><th scope="col">Here</th><th scope="col">Incoming</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="backup-caution">${caution}Continuing replaces all cards, progress and settings here.</p>
 <label class="backup-keep"><input type="checkbox" name="keep" checked><span>Keep a local restore point<small>The current collection, including uploads, stays in this browser. ${hasPoint ? 'Continuing replaces the previous restore point, or erases it if unchecked.' : 'Clearing browser data removes this copy too.'}</small></span></label>
 </div>
 ${btn('export', 'Back up current collection', 'Download', 'textbtn')}
 ${buttons('Replace collection')}`
}
