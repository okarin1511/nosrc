#!/usr/bin/env node
// Turns bench/results/<app>-{build,rebuild,baseline}.json into bench/RESULTS.md.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dir = join(here, 'results')
const load = async f => existsSync(join(dir, f)) ? JSON.parse(await readFile(join(dir, f), 'utf8')) : null
const apps = [...new Set((await readdir(dir)).map(f => f.match(/^(.+)-(build|rebuild|baseline|baseline-spec|baseline-names)\.json$/)?.[1]).filter(Boolean))].sort()

const cell = (r, n) => {
  const s = r?.stages.find(x => x.stage === n)
  return s ? `${s.passed}/${s.behaviours}` : '–'
}
const total = r => r ? `**${r.passed}/${r.total}**` : '–'
const cost = r => r ? `${r.secs}s, $${r.cost.toFixed(2)}` : '–'

const out = ['# nosrc on broad prompts', '',
  'Behaviours passing per stage, scored by the same frozen checks. "build" is `nosrc build` from the app.md that `nosrc new` wrote; "rebuild" deletes the code and builds again from app.md alone; "baseline" is one plain `claude -p` given only the one-line idea (plus "static web app, index.html, no build step") in an empty directory; "baseline: app.md" is the same single call given the app.md that `nosrc new` wrote instead of the idea; "+ names" is that call once app.md also lists the accessible names the checks use. Sonnet throughout, one run each.', '']
for (const app of apps) {
  const [build, rebuild, baseline, specOnly, named] = await Promise.all(['build', 'rebuild', 'baseline', 'baseline-spec', 'baseline-names'].map(k => load(`${app}-${k}.json`)))
  const ref = build ?? rebuild
  out.push(`## ${app}${baseline?.idea ? `: "${baseline.idea}"` : ''}`, '',
    '| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |', '|---|---|---|---|---|---|')
  for (const s of ref.stages) {
    out.push(`| ${s.name} | ${cell(build, s.stage)} | ${cell(rebuild, s.stage)} | ${cell(baseline, s.stage)} | ${cell(specOnly, s.stage)} | ${cell(named, s.stage)} |`)
  }
  out.push(`| **all** | ${total(build)} | ${total(rebuild)} | ${total(baseline)} | ${total(specOnly)} | ${total(named)} |`,
    `| time, cost | ${cost(build)} | ${cost(rebuild)} | ${cost(baseline)} | ${cost(specOnly)} | ${cost(named)} |`, '')
  const notes = []
  for (const [k, r] of [['build', build], ['rebuild', rebuild]]) {
    if (!r) continue
    const regress = r.stages.reduce((n, s) => n + (s.regressionsIntroduced ?? 0), 0)
    const left = r.stages.reduce((n, s) => n + (s.regressionsRemaining ?? 0), 0)
    const rounds = r.stages.reduce((n, s) => n + s.rounds, 0)
    const checks = r.stages.reduce((n, s) => n + (s.checkCost ?? 0), 0)
    notes.push(`${k}: ${rounds} fix rounds, ${regress} earlier-stage regressions caught (${left} left at the end)${checks ? `, $${checks.toFixed(2)} of it compiling checks` : ''}`)
  }
  if (notes.length) out.push(...notes.map(n => `- ${n}`), '')
}
if (existsSync(join(here, 'NOTES.md'))) out.push((await readFile(join(here, 'NOTES.md'), 'utf8')).trim())
await writeFile(join(here, 'RESULTS.md'), `${out.join('\n')}\n`)
process.stdout.write(out.join('\n') + '\n')
