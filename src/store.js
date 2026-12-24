import { starter } from './starter.js'
import { validate } from './engine.js'
import { validateLearning } from './learn/state.js'
import { allCourses as catalog } from './learn/catalog.js'

let connection
let pointTime = null
let version = 0
let stale = false
let savedImages = {}
const notice = document.querySelector('#warning')
function warn(text) {
  notice.textContent = text
}
function result(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
// Keep the potentially large image data out of ordinary review writes.
export async function open() {
  try {
    const request = indexedDB.open('flit-study', 2)
    request.onblocked = () => warn('Close other Flit tabs to finish upgrading local storage.')
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('collections')) db.createObjectStore('collections')
      if (!db.objectStoreNames.contains('images')) db.createObjectStore('images')
    }
    connection = await result(request)
    connection.onversionchange = () => {
      connection.close()
      connection = null
      warn('Storage was updated in another tab. Reload to keep saving your changes.')
    }
    const tx = connection.transaction(['collections', 'images'])
    const media = tx.objectStore('images')
    const [known, ids, values, when] = await Promise.all([
      result(tx.objectStore('collections').get('personal')),
      result(media.getAllKeys()),
      result(media.getAll()),
      result(tx.objectStore('collections').get('restore-time')),
    ])
    if (known) {
      version = known.version
      if (Number.isSafeInteger(when)) pointTime = when
      savedImages = Object.fromEntries(ids.map((id, i) => [id, values[i]]))
      validateLearning(known.db, catalog)
      return validate({ ...known.db, images: { ...savedImages } })
    }
    const db = starter()
    save(db)
    return db
  } catch {
    connection?.close()
    connection = null
    warn(
      'Local storage is unavailable or the saved data could not be read. This session is temporary. Export a backup before closing.',
    )
    return starter()
  }
}
export function save(db) {
  if (!connection || stale) return
  const fail = () => {
    stale = true
    warn('Changes could not be saved. Export a backup in Settings before leaving.')
  }
  try {
    const tx = connection.transaction(['collections', 'images'], 'readwrite')
    tx.onabort = fail
    const catalog = tx.objectStore('collections')
    const media = tx.objectStore('images')
    const { images = {}, ...rest } = db
    const snapshot = structuredClone(rest)
    const pending = { ...images }
    function write(check) {
      if (stale) return
      if (check !== version) {
        stale = true
        warn(staleText)
        return
      }
      for (const [id, data] of Object.entries(pending)) {
        if (savedImages[id] !== data) media.put(data, id)
      }
      for (const id of Object.keys(savedImages)) {
        if (!Object.hasOwn(pending, id)) media.delete(id)
      }
      savedImages = pending
      catalog.put({ db: snapshot, version: ++version }, 'personal')
      catalog.put(version, 'version')
    }
    const meta = catalog.get('version')
    meta.onsuccess = () => {
      if (meta.result !== undefined) return write(meta.result)
      // The earliest builds stored the version only on the collection itself.
      const prior = catalog.get('personal')
      prior.onsuccess = () => write(prior.result?.version || 0)
    }
    tx.oncomplete = () => {
      if (!stale) warn('')
    }
  } catch {
    fail()
  }
}

// A single local undo copy lives outside the active collection. It never
// travels with a JSON export and it is touched only by explicit recovery actions.
export const recoveryTime = () => pointTime
const unavailable =
  'Storage is unavailable here. Keep your backup and reload in a browser that allows local storage.'
const staleText =
  'This collection changed in another tab. Saving is paused. Export any changes here, then reload.'
const failure =
  'Flit could not finish the change. Your previous data is intact. Check available storage and try again.'
function checkWritable() {
  if (!connection) throw Error(unavailable)
  if (stale) throw Error('Saving is paused. Export your changes here, then reload.')
}
export async function readRecovery() {
  checkWritable()
  const tx = connection.transaction('collections')
  const snapshot = await result(tx.objectStore('collections').get('restore-point'))
  if (!snapshot || snapshot.at !== pointTime)
    throw Error('The restore point changed. Reload to check again.')
  validateLearning(snapshot.db, catalog)
  return validate(snapshot.db)
}
// A clear and a restore both advance the same version used by ordinary saves.
// Recheck the version *inside* the transaction, including after a preview.
export async function changeCollection(next, keep = false) {
  checkWritable()
  const replacing = next !== null
  if (replacing) {
    validateLearning(next, catalog)
    validate(next)
  }
  return new Promise((resolve, reject) => {
    const tx = connection.transaction(['collections', 'images'], 'readwrite'),
      collection = tx.objectStore('collections'),
      media = tx.objectStore('images')
    const active = collection.get('personal')
    let problem,
      updated,
      at = null
    tx.onabort = () => reject(Error(problem || failure))
    tx.oncomplete = () => {
      version = updated
      pointTime = at
      if (replacing) savedImages = { ...next.images }
      warn('')
      resolve()
    }
    active.onsuccess = () => {
      try {
        checkWritable()
        const previous = active.result
        if (!previous || previous.version !== version) {
          stale = true
          warn(staleText)
          throw Error(staleText)
        }
        updated = version + 1
        if (keep && replacing) {
          at = Date.now()
          collection.put({ at, db: { ...previous.db, images: savedImages } }, 'restore-point')
          collection.put(at, 'restore-time')
        } else {
          collection.delete('restore-point')
          collection.delete('restore-time')
        }
        const { images = {}, ...rest } = replacing ? next : previous.db
        if (replacing) {
          media.clear()
          for (const [id, value] of Object.entries(images)) media.put(value, id)
        }
        collection.put({ db: rest, version: updated }, 'personal')
        collection.put(updated, 'version')
      } catch (error) {
        if (stale || !connection) problem = error.message
        tx.abort()
      }
    }
  })
}
