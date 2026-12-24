// Has Claude write each task in each language (one shot, no tools), then
// builds, runs and checks it. Usage: node run.mjs [samples] [lang,...] [task,...]
import { spawn } from 'node:child_process'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { claude } from '../../packages/nosrc/lib/claude.mjs'
import { TASKS, LANGS } from './tasks.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const RUN_TIMEOUT_MS = 60_000
const CONCURRENCY = 8
const say = s => process.stdout.write(`${s}\n`)

const SYSTEM = `You write one complete, correct, fast program. Reply with only the source code:
no prose, no explanation, no code fences. Read all input from stdin and write to stdout.`

const strip = s => s.trim().replace(/^```[\w+-]*\n?/, '').replace(/\n?```$/, '').trim()

function exec(cmd, args, { cwd, timeout }) {
  return new Promise(resolve => {
    const t0 = performance.now()
    const p = spawn(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    let out = '', err = ''
    const timer = setTimeout(() => p.kill('SIGKILL'), timeout)
    p.stdout.on('data', d => { out += d })
    p.stderr.on('data', d => { err += d })
    p.on('error', e => { clearTimeout(timer); resolve({ code: -1, out, err: e.message, ms: performance.now() - t0 }) })
    p.on('close', code => { clearTimeout(timer); resolve({ code, out, err, ms: performance.now() - t0 }) })
  })
}

async function cell(task, lang, sample) {
  const L = LANGS[lang]
  const dir = join(HERE, 'out', `${task}-${lang}-${sample}`)
  await mkdir(dir, { recursive: true })
  const r = { task, lang, sample }
  try {
    const gen = await claude(`Language: ${L.name}\n\nTask:\n${TASKS[task]}`, { system: SYSTEM })
    Object.assign(r, { tokens: gen.tokens, genMs: gen.ms, cost: gen.cost })
    const code = strip(gen.text)
    r.chars = code.length
    await writeFile(join(dir, L.file), code)
    if (L.build) {
      const b = await exec(L.build[0], L.build.slice(1), { cwd: dir, timeout: 120_000 })
      r.buildMs = b.ms
      if (b.code !== 0) return { ...r, status: 'build-fail', detail: b.err.slice(0, 300) }
    } else r.buildMs = 0
    return { ...r, status: 'built', dir }
  } catch (e) {
    return { ...r, status: 'error', detail: e.message.slice(0, 300) }
  }
}

async function pool(jobs, n) {
  const results = []
  let next = 0
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++]
      const r = await job()
      say(`${r.status.padEnd(10)} ${r.task}/${r.lang}#${r.sample} tokens=${r.tokens ?? '-'} run=${r.runMs?.toFixed(0) ?? '-'}ms`)
      results.push(r)
    }
  }))
  return results
}

// Timed one at a time after generation, best of 3, so parallel model calls do
// not slow the programs down.
async function measure(r) {
  if (r.status !== 'built') return r
  const L = LANGS[r.lang]
  const want = (await readFile(join(HERE, 'inputs', `${r.task}.in`.replace('.in', '.out')), 'utf8')).trim()
  const norm = s => s.trim().split('\n').map(l => l.trim()).join('\n')
  const cmd = `${L.run.join(' ')} < ${join(HERE, 'inputs', `${r.task}.in`)}`
  let best = Infinity
  for (let i = 0; i < 3; i++) {
    const run = await exec('sh', ['-c', cmd], { cwd: r.dir, timeout: RUN_TIMEOUT_MS })
    if (run.code !== 0) return { ...r, runMs: run.ms, status: run.ms >= RUN_TIMEOUT_MS ? 'timeout' : 'crash', detail: run.err.slice(0, 300) }
    if (norm(run.out) !== norm(want)) return { ...r, runMs: run.ms, status: 'wrong', detail: run.out.slice(0, 200) }
    best = Math.min(best, run.ms)
  }
  return { ...r, runMs: best, status: 'pass' }
}

const [mode, ...rest] = process.argv.slice(2)
let built
if (mode === 'retime') {
  built = (await Promise.all(rest.map(async f => JSON.parse(await readFile(f, 'utf8'))))).flat()
    .map(r => ({ ...r, dir: join(HERE, 'out', `${r.task}-${r.lang}-${r.sample}`), status: r.buildMs !== undefined && !['build-fail', 'error'].includes(r.status) ? 'built' : r.status }))
} else {
  const [samples = '2', langs = Object.keys(LANGS).join(','), tasks = Object.keys(TASKS).join(',')] = [mode, ...rest]
  const jobs = []
  for (let s = 1; s <= Number(samples); s++)
    for (const t of tasks.split(','))
      for (const l of langs.split(',')) jobs.push(() => cell(t, l, s))
  built = await pool(jobs, CONCURRENCY)
}
const results = []
for (const r of built) {
  const m = await measure(r)
  say(`${m.status.padEnd(10)} ${m.task}/${m.lang}#${m.sample} tokens=${m.tokens ?? '-'} run=${m.runMs?.toFixed(0) ?? '-'}ms`)
  results.push(m)
}
const file = join(HERE, `results-${Date.now()}.json`)
await writeFile(file, JSON.stringify(results, null, 2))
say(`\nwrote ${file}`)
