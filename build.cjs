const fs = require('node:fs'),
  es = require('esbuild')
const opts = {
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  target: 'es2022',
  platform: 'browser',
  legalComments: 'none',
  external: ['fs', 'path', 'crypto', 'os', 'node:*'],
}
const js = (file, define = {}) =>
  es.buildSync({ ...opts, entryPoints: [file], define }).outputFiles[0].text
const worker = js('src/import-worker.js')
const main = js('src/main.js', { IMPORT_WORKER: JSON.stringify(worker) })
const font = fs
  .readFileSync('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2')
  .toString('base64')
const css = [
  'style',
  'composer',
  'backup',
  'learn/course',
  'learn/lesson',
  'learn/market',
  'learn/keep',
  'learn/festival',
  'learn/evidence',
  'learn/trips',
  'learn/quick',
  'learn/shelf',
  'learn/mind',
  'learn/levels',
  'learn/connections',
  'learn/coach',
  'home/landing',
  'home/sample',
  'across/links',
]
  .map((name) => fs.readFileSync('src/' + name + '.css', 'utf8'))
  .join('\n')
  .replace('FONT_DATA', font)
const licenses = [
  'ts-fsrs',
  '@open-spaced-repetition/srs-kit',
  'lucide',
  '@fontsource-variable/dm-sans',
  'papaparse',
  'fflate',
  'fzstd',
  'sql.js',
]
  .map((lib) => lib + '\n' + fs.readFileSync('node_modules/' + lib + '/LICENSE', 'utf8'))
  .join('\n\n')
fs.writeFileSync('THIRD-PARTY.txt', licenses)
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync(
  'dist/Flit.html',
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; font-src data:; img-src data: blob:; worker-src blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>Flit · Home</title>
<meta name="theme-color" content="#f7f8fc">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23634ef3' d='M1 3 30 10 13 31 14 16 4 24 8 12Z'/%3E%3C/svg%3E">
<style>${css}</style></head>
<body><div id="warning" role="alert"></div><div id="app"></div>
<dialog id="dialog"></dialog><div id="toast" role="status"></div>
<noscript>Open Flit in a browser with JavaScript enabled to study.</noscript>
<script>${main.replace(/<\/script/gi, '<\\/script')}</script>
<script type="text/plain" id="licenses">${licenses.replace(/<\/script/gi, '<\\/script')}</script></body></html>`,
)
