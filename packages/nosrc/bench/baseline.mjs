#!/usr/bin/env node
// The baseline nosrc is measured against: one plain `claude -p` given only the
// one-line idea in an empty directory (plus the target, so the result can be
// served the same way), then the example's frozen checks run against it.
//
//   node bench/baseline.mjs <example dir> "<one-line idea>" [--spec] [--no-names] [--as <kind>] [--rescore]
//
// --no-names gives the call app.md without its "## Names the checks rely on" section.
// --as <kind> names the result (e.g. baseline-names when app.md has its names section).
// --rescore skips the model call and re-runs the checks against the app
// already in bench/out, keeping the recorded time and cost.
//
// With --spec the one call gets the example's app.md instead of the idea, which
// separates what the spec is worth from what the staged check-and-fix loop adds.
import { mkdir, rm, writeFile, readFile } from 'node:fs/promises'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { claude } from '../lib/claude.mjs'
import { readSpec } from '../lib/spec.mjs'
import { withNames } from '../lib/names.mjs'
import { runChecks } from '../lib/checks.mjs'
import { serve } from '../lib/serve.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const [example, idea, ...flags] = process.argv.slice(2)
const withSpec = flags.includes('--spec')
const rescore = flags.includes('--rescore')
if (!example || !idea) throw new Error('usage: node bench/baseline.mjs <example dir> "<idea>"')
const root = resolve(example)
const name = basename(root)
const asAt = flags.indexOf('--as')
const kind = asAt >= 0 ? flags[asAt + 1] : withSpec ? 'baseline-spec' : 'baseline'
const app = join(here, 'out', `${name}-${kind}`)
const resultFile = join(here, 'results', `${name}-${kind}.json`)
if (!rescore) {
  await rm(app, { recursive: true, force: true })
  await mkdir(app, { recursive: true })
}

const spec = await readSpec(join(root, 'app.md'))
const specText = flags.includes('--no-names') ? withNames(spec.text, []) : spec.text
const prompt = `${withSpec ? `Build this app:\n\n${specText}` : idea}

Build it as a static web app in the current directory: index.html as the entry point, plain HTML, CSS and JavaScript, no build step, no package installs, no network or CDNs.`
const t0 = Date.now()
const before = rescore ? JSON.parse(await readFile(resultFile, 'utf8')) : null
const r = before ?? await claude(prompt, { cwd: app, tools: 'Read,Write,Edit,Glob,Grep,Bash', budget: 5 })
const secs = before?.secs ?? Math.round((Date.now() - t0) / 1000)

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
const out = { idea: before?.idea ?? idea, secs, cost: +r.cost.toFixed(4), tokens: r.tokens, stopped: r.stopped, passed, total: results.length, stages }
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(resultFile, `${JSON.stringify(out, null, 2)}\n`)
for (const s of stages) process.stdout.write(`${s.name}: ${s.passed}/${s.behaviours}\n`)
process.stdout.write(`${kind} ${name}: ${passed}/${results.length} · ${secs}s · $${r.cost.toFixed(2)}\n`)
