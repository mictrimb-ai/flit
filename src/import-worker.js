import initSQL from 'sql.js/dist/sql-wasm-inline.js'
import { unzipSync } from 'fflate'
import { Decompress } from 'fzstd'
const max = 48 * 1024 * 1024
// Read only the collection database, ignoring media and all archive paths.
self.onmessage = async ({ data }) => {
  try {
    const files = unzipSync(new Uint8Array(data), {
      filter: (e) => {
        if (!/^collection\.(anki2|anki21|anki21b)$/.test(e.name)) return false
        if (e.originalSize > max) throw Error('Collection too large. Try exporting a smaller deck.')
        return true
      },
    })
    let bytes = files['collection.anki21'] || files['collection.anki2']
    if (files['collection.anki21b']) {
      const parts = []
      let n = 0
      const decoder = new Decompress((chunk) => {
        n += chunk.length
        if (n > max) throw Error('Collection too large. Try exporting a smaller deck.')
        parts.push(chunk.slice())
      })
      decoder.push(files['collection.anki21b'], true)
      bytes = new Uint8Array(n)
      let i = 0
      for (const chunk of parts) {
        bytes.set(chunk, i)
        i += chunk.length
      }
    }
    if (!bytes) throw Error('No Anki collection file found.')
    const SQL = await initSQL(),
      db = new SQL.Database(bytes)
    db.run('PRAGMA query_only = ON')
    db.run('PRAGMA trusted_schema = OFF')
    const rows = db.exec('SELECT flds FROM notes ORDER BY id LIMIT 10001')[0]?.values || []
    db.close()
    self.postMessage({ rows: rows.map(([x]) => String(x).split('\x1f')) })
  } catch (error) {
    self.postMessage({ error: 'Unable to read this package. Try a plain-text export. ' + error.message })
  }
}
