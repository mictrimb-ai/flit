import { starter } from './starter.js'
import { validate } from './engine.js'
let connection,
  version = 0,
  stale = false
const notice = document.querySelector('#warning')
export function warn(text) {
  notice.textContent = text
}
export async function open() {
  try {
    const known = await new Promise((resolve, reject) => {
      const req = indexedDB.open('flit-study', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('collections')
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        connection = req.result
        const read = connection.transaction('collections').objectStore('collections').get('personal')
        read.onsuccess = () => resolve(read.result)
        read.onerror = () => reject(read.error)
      }
    })
    if (known) {
      version = known.version
      return validate(known.db)
    }
    const db = starter()
    save(db)
    return db
  } catch (err) {
    connection = null
    warn('Local storage unavailable. This is a temporary session. Export a backup before closing.')
    return starter()
  }
}
export function save(db) {
  if (!connection || stale) return
  const fail = () => warn('Changes could not be saved. Export a backup in Settings before leaving.')
  try {
    const tx = connection.transaction('collections', 'readwrite')
    tx.onabort = fail
    const obj = tx.objectStore('collections')
    const req = obj.get('personal')
    const snapshot = structuredClone(db)
    req.onsuccess = () => {
      if ((req.result?.version || 0) !== version) {
        stale = true
        warn(
          'This collection changed in another tab. Saving is paused. Export any changes here, then reload.',
        )
        return
      }
      obj.put({ db: snapshot, version: ++version }, 'personal')
    }
    tx.oncomplete = () => {
      if (!stale) warn('')
    }
  } catch {
    fail()
  }
}
