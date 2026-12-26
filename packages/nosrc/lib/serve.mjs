import http from 'node:http'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, extname, normalize } from 'node:path'

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm',
}

// The app's own server, when the build has one: plain Node, started as
// `node server.mjs` with PORT and DATA_DIR. Without it the app is static.
export const SERVER = 'server.mjs'

function staticServer(root) {
  const server = http.createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
    const file = join(root, path.endsWith('/') ? `${path}index.html` : path)
    try {
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      res.end(body)
    } catch {
      res.writeHead(404)
      res.end('not found')
    }
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({
      url: `http://127.0.0.1:${server.address().port}/`,
      close: () => server.close(),
    }))
  })
}

const freePort = () => new Promise((resolve, reject) => {
  const s = net.createServer()
  s.on('error', reject)
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => resolve(port)) })
})

// Starts one instance of the app's server with its own empty data directory
// (or `dataDir`, to keep data), and waits until it answers.
export async function startAppServer(root, { dataDir, timeoutMs = 10_000 } = {}) {
  const port = await freePort()
  const data = dataDir ?? await mkdtemp(join(tmpdir(), 'nosrc-data-'))
  const child = spawn(process.execPath, [SERVER], {
    cwd: root, env: { ...process.env, PORT: String(port), DATA_DIR: data, HOST: '127.0.0.1' }, stdio: ['ignore', 'ignore', 'pipe'],
  })
  let stderr = '', exited = null
  child.stderr.on('data', d => { stderr = (stderr + d).slice(-2000) })
  child.on('exit', code => { exited = code })
  const url = `http://127.0.0.1:${port}/`
  const close = async () => {
    if (exited === null) { child.kill(); await new Promise(r => child.once('exit', r)) }
    if (!dataDir) await rm(data, { recursive: true, force: true })
  }
  for (const until = Date.now() + timeoutMs; Date.now() < until;) {
    if (exited !== null) break
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(1000) })
      if (r.status < 500) return { url, close }
    } catch { /* not up yet */ }
    await new Promise(r => setTimeout(r, 100))
  }
  await close()
  throw new Error(`${SERVER} did not answer on ${url}${exited !== null ? ` (it exited with code ${exited})` : ''}${stderr ? `:\n${stderr.trim()}` : ''}`)
}

// Serves the build in `root`. `fresh()` gives a check its own clean app: for a
// static build the shared static server, for a build with server.mjs a new
// server process with empty data, so checks never see each other's state.
// The choice is made on every call, since server.mjs may appear mid-build.
export async function serve(root) {
  const stat = await staticServer(root)
  return {
    url: stat.url,
    root,
    hasServer: () => existsSync(join(root, SERVER)),
    fresh: async () => existsSync(join(root, SERVER)) ? startAppServer(root) : { url: stat.url, close: async () => {} },
    close: () => stat.close(),
  }
}
