import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from '../lib/serve.mjs'
import { runChecks } from '../lib/checks.mjs'

// A hand-written app with its own server: a shared message list behind /api/messages.
const SERVER = `import http from 'node:http'
import { readFile } from 'node:fs/promises'
const messages = []
http.createServer(async (req, res) => {
  if (req.url === '/api/messages' && req.method === 'POST') {
    let body = ''; for await (const c of req) body += c
    messages.push(JSON.parse(body).text); res.writeHead(201).end(); return
  }
  if (req.url === '/api/messages') { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(messages)); return }
  res.writeHead(200, { 'content-type': 'text/html' }).end(await readFile(new URL('./index.html', import.meta.url)))
}).listen(Number(process.env.PORT), '127.0.0.1')
`
const PAGE = `<!doctype html><title>t</title>
<label>Message <input id=m></label><button id=s>Send</button><ul aria-label="Messages" id=l></ul>
<script>
const draw = async () => { const ms = await (await fetch('/api/messages')).json(); l.innerHTML = ms.map(m => '<li>' + m + '</li>').join('') }
s.onclick = async () => { await fetch('/api/messages', { method: 'POST', body: JSON.stringify({ text: m.value }) }); m.value = ''; draw() }
setInterval(draw, 300); draw()
</script>`

const TWO_TABS = `export default async ({ page, expect, newPage }) => {
  const second = await newPage()
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Hi from tab two')
  await second.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Hi from tab two')).toBeVisible({ timeout: 8000 })
}`
const EMPTY = `export default async ({ page, expect }) => {
  await page.waitForTimeout(800)
  await expect(page.getByRole('listitem')).toHaveCount(0)
}`

test('a build with server.mjs gets a fresh server per check, and checks can open a second tab', async () => {
  const root = await mkdtemp(join(tmpdir(), 'nosrc-server-'))
  const build = join(root, 'build'), checks = join(root, 'checks')
  await mkdir(build); await mkdir(checks)
  await writeFile(join(build, 'server.mjs'), SERVER)
  await writeFile(join(build, 'index.html'), PAGE)
  await writeFile(join(checks, 'aaaaaaaa.mjs'), TWO_TABS)
  await writeFile(join(checks, 'bbbbbbbb.mjs'), EMPTY)
  const app = await serve(build)
  try {
    const results = await runChecks([{ id: 'aaaaaaaa', text: 'two tabs' }, { id: 'bbbbbbbb', text: 'starts empty' }], checks, app, join(root, 'shots'))
    for (const r of results) assert.ok(r.pass, `${r.text}: ${r.error}`)
  } finally {
    app.close()
  }
})
