import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(new URL('../dist/Flit.html', import.meta.url))
const tour = process.argv.includes('--tour')
  ? readFileSync(new URL('../dist/Flit-Tour.html', import.meta.url))
  : null
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)
if (!Number.isInteger(port) || port <= 0 || port > 65535) throw Error('Check PORT in .env')
const server = createServer((req, res) => {
  const path = req.url.split('?')[0]
  const body = ['/', '/index.html', '/Flit.html'].includes(path)
    ? html
    : ['/tour', '/Flit-Tour.html'].includes(path)
      ? tour
      : null
  if ((req.method !== 'GET' && req.method !== 'HEAD') || !body) {
    res.writeHead(404, { 'Content-Type': 'text/plain' })
    res.end('Not found')
    return
  }
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  })
  res.end(body)
})
server.listen(port, host, () => {
  const url = 'http://' + host + ':' + port
  console.log('Flit is available at ' + url)
  if (tour) console.log('The guided tour is available at ' + url + '/tour')
})
