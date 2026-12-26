#!/usr/bin/env node
// Runs an app's frozen checks N times against its current build, with no model
// calls, idle or with every core busy, and records how often each check passed.
//
//   node bench/flaky.mjs <app dir> [runs, default 20] [--load] [--app <other build>] [--as <name>]
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { availableParallelism } from 'node:os'
import { Worker } from 'node:worker_threads'
import { readSpec } from '../lib/spec.mjs'
import { runChecks } from '../lib/checks.mjs'
import { serve } from '../lib/serve.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const root = resolve(args[0] ?? '')
const runs = Number(args[1] ?? 20)
const load = args.includes('--load')
const name = args.includes('--as') ? args[args.indexOf('--as') + 1] : `${basename(root)}-flaky-${load ? 'load' : 'idle'}`

// One busy loop per core, for the whole measurement.
const burners = load ? Array.from({ length: availableParallelism() }, () =>
  new Worker('for (;;) { Math.sqrt(Math.random()) }', { eval: true })) : []

const spec = await readSpec(join(root, 'app.md'))
const build = args.includes('--app') ? resolve(args[args.indexOf('--app') + 1]) : join(root, '.nosrc', 'build')
const app = await serve(build)
const counts = Object.fromEntries(spec.behaviors.map(b => [b.id, { text: b.text, passed: 0, errors: [] }]))
const t0 = Date.now()
let clean = 0
try {
  for (let i = 1; i <= runs; i++) {
    const results = await runChecks(spec.behaviors, join(root, '.nosrc', 'checks'), app, join(here, 'out', 'flaky-shots'))
    for (const r of results) {
      if (r.pass) counts[r.id].passed++
      else if (counts[r.id].errors.length < 3) counts[r.id].errors.push(r.error.split('\n').slice(0, 3).join(' | '))
    }
    if (results.every(r => r.pass)) clean++
    process.stdout.write(`run ${i}: ${results.filter(r => r.pass).length}/${results.length}\n`)
  }
} finally {
  app.close()
  await Promise.all(burners.map(w => w.terminate()))
}
const flaky = Object.entries(counts).filter(([, c]) => c.passed < runs).map(([id, c]) => ({ id, ...c }))
const out = {
  app: basename(root), runs, load: load ? `${burners.length} busy cores` : 'idle', secs: Math.round((Date.now() - t0) / 1000),
  checks: spec.behaviors.length, allPassedRuns: clean, checkRuns: runs * spec.behaviors.length,
  checkPasses: Object.values(counts).reduce((n, c) => n + c.passed, 0), flaky,
}
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(join(here, 'results', `${name}.json`), `${JSON.stringify(out, null, 2)}\n`)
process.stdout.write(`${out.checkPasses}/${out.checkRuns} check runs passed (${out.load}); flaky: ${flaky.map(f => `${f.id} ${f.passed}/${runs}`).join(', ') || 'none'}\n`)
