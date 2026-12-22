import { starter } from './starter.js'
import { validate } from './engine.js'
import { validateLearning } from './learn/state.js'
import { catalog } from './learn/catalog.js'

let connection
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
    const [known, ids, values] = await Promise.all([
      result(tx.objectStore('collections').get('personal')),
      result(media.getAllKeys()),
      result(media.getAll()),
    ])
    if (known) {
      version = known.version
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
        warn(
          'This collection changed in another tab. Saving is paused. Export any changes here, then reload.',
        )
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
