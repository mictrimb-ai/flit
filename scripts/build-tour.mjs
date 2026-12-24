import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { bird } from '../src/art.js'
import { stops } from './tour/stops.mjs'

// Reuse the production shell, styles, font and notices. Only the copy in
// the sandbox runs the memory-only store and the tour's entry point.
const read = (file) => readFileSync(file, 'utf8')
const app = read('dist/Flit.html')
const start = app.indexOf('<script>'),
  end = app.indexOf('</script>')
if (start < 0 || end <= start || !app.includes('</style>'))
  throw Error('Check the app template before building the tour.')
const options = {
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  target: 'es2022',
  platform: 'browser',
  legalComments: 'none',
  external: ['fs', 'path', 'crypto', 'os', 'node:*'],
}
const compile = async (entry, overrides = {}) =>
  (await build({ ...options, entryPoints: [entry], ...overrides })).outputFiles[0].text
const worker = await compile('src/import-worker.js')
const demo = await compile('scripts/tour/entry.js', {
  define: { IMPORT_WORKER: JSON.stringify(worker) },
  plugins: [
    {
      name: 'in-memory-collection',
      setup(builder) {
        builder.onResolve({ filter: /^\.\/store\.js$/ }, () => ({
          path: resolve('scripts/tour/store.js'),
        }))
      },
    },
  ],
})
if (demo.includes('indexedDB')) throw Error('A tour must never access browser storage.')
const hidden =
  '[data-act=settings],[data-act=import],[data-act=export],[data-act=csv],[data-act=restore]{display:none!important}'
const frame =
  app.slice(0, start).replace('</style>', hidden + '</style>') +
  '<script>/*SAMPLE_STATE*/' +
  demo.replace(/<\/script/gi, '<\\/script') +
  app.slice(end)
const parts = {
  BIRD_MARK: bird,
  FONT_BASE64: readFileSync(
    'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
  ).toString('base64'),
  TOUR_FRAME: Buffer.from(frame).toString('base64'),
  LIVE_ARTIFACT: Buffer.from(app).toString('base64'),
  TOUR_DATA: Buffer.from(JSON.stringify(stops)).toString('base64'),
}
let html = read('scripts/tour/shell.html')
for (const [key, value] of Object.entries(parts)) {
  if (!html.includes(key)) throw Error('Missing tour placeholder ' + key)
  html = html.replace(key, () => value)
}
writeFileSync('dist/Flit-Tour.html', html)
console.log('Built dist/Flit-Tour.html with ' + stops.length + ' stops.')
