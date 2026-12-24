#!/usr/bin/env node
// The baseline nosrc is measured against: one plain `claude -p` given only the
// one-line idea in an empty directory (plus the target, so the result can be
// served the same way), then the example's frozen checks run against it.
//
//   node bench/baseline.mjs <example dir> "<one-line idea>" [--spec]
//
// With --spec the one call gets the example's app.md instead of the idea, which
// separates what the spec is worth from what the staged check-and-fix loop adds.
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { claude } from '../lib/claude.mjs'
import { readSpec } from '../lib/spec.mjs'
import { runChecks } from '../lib/checks.mjs'
import { serve } from '../lib/serve.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const [example, idea, flag] = process.argv.slice(2)
const withSpec = flag === '--spec'
if (!example || !idea) throw new Error('usage: node bench/baseline.mjs <example dir> "<idea>"')
const root = resolve(example)
const name = basename(root)
const kind = withSpec ? 'baseline-spec' : 'baseline'
const app = join(here, 'out', `${name}-${kind}`)
await rm(app, { recursive: true, force: true })
await mkdir(app, { recursive: true })

const spec = await readSpec(join(root, 'app.md'))
const prompt = `${withSpec ? `Build this app:\n\n${spec.text}` : idea}

Build it as a static web app in the current directory: index.html as the entry point, plain HTML, CSS and JavaScript, no build step, no package installs, no network or CDNs.`
const t0 = Date.now()
const r = await claude(prompt, { cwd: app, tools: 'Read,Write,Edit,Glob,Grep,Bash', budget: 5 })
const secs = Math.round((Date.now() - t0) / 1000)

const server = await serve(app)
let results
try {
  results = await runChecks(spec.behaviors, join(root, '.nosrc', 'checks'), server.url, join(app, '.shots'))
} finally {
  server.close()
}
const stages = spec.stages.map(s => {
  const rs = results.filter(x => x.stage === s.n)
  return { stage: s.n, name: s.name, passed: rs.filter(x => x.pass).length, behaviours: rs.length }
})
const passed = results.filter(x => x.pass).length
const out = { idea, secs, cost: +r.cost.toFixed(4), tokens: r.tokens, stopped: r.stopped, passed, total: results.length, stages }
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(join(here, 'results', `${name}-${kind}.json`), `${JSON.stringify(out, null, 2)}\n`)
for (const s of stages) process.stdout.write(`${s.name}: ${s.passed}/${s.behaviours}\n`)
process.stdout.write(`${kind} ${name}: ${passed}/${results.length} · ${secs}s · $${r.cost.toFixed(2)}\n`)
