#!/usr/bin/env node
// Turns bench/results/<app>-{build,rebuild,baseline}.json into bench/RESULTS.md.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dir = join(here, 'results')
const load = async f => existsSync(join(dir, f)) ? JSON.parse(await readFile(join(dir, f), 'utf8')) : null
const apps = [...new Set((await readdir(dir)).map(f => f.match(/^(.+)-(build|rebuild|baseline|baseline-spec|baseline-names|regress|gaps)\.json$/)?.[1]).filter(Boolean))].sort()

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
// Variance: the first build plus any bench/variance.mjs runs (<app>-build-<n>.json).
const files = await readdir(dir)
const median = xs => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
const spread = (xs, f = x => x) => `${f(median(xs))} (${f(Math.min(...xs))}–${f(Math.max(...xs))})`
const vrows = []
for (const app of apps) {
  const runs = [await load(`${app}-build.json`), ...await Promise.all(files.filter(f => new RegExp(`^${app}-build-\\d+\\.json$`).test(f)).sort().map(load))].filter(Boolean)
  if (runs.length < 2) continue
  vrows.push(`| ${app} | ${runs.length} | ${runs.map(r => `${r.passed}/${r.total}`).join(', ')} | ${spread(runs.map(r => r.passed / r.total * 100), x => `${Math.round(x)}%`)} | ${spread(runs.map(r => r.secs), x => `${Math.round(x)}s`)} | ${spread(runs.map(r => r.cost), x => `$${x.toFixed(2)}`)} | ${spread(runs.map(r => r.stages.reduce((n, st) => n + st.rounds, 0)))} |`)
}
if (vrows.length) {
  out.push('## Variance across fresh builds', '',
    'Each run starts from the same app.md (without its names section) in an empty directory: new checks, new code. Run 1 is the build in the table above, made before review and exact names existed. Median (min–max).', '',
    '| app | runs | passing per run | passing | time | cost | fix rounds |', '|---|---|---|---|---|---|---|', ...vrows, '')
}

// Regression proof (bench/regress.mjs) and the approval flow (bench/approve-e2e.mjs).
const regress = (await Promise.all(apps.map(a => load(`${a}-regress.json`)))).filter(Boolean)
if (regress.length) {
  out.push('## Regression proof', '',
    'bench/regress.mjs rebuilds an example\'s last stage and, right after generation, adds a script that makes every save a no-op. Only earlier stages\' frozen "after reloading" checks cover that.', '',
    '| app | stage rebuilt | earlier-stage checks broken | left broken | fix rounds | final | cost |', '|---|---|---|---|---|---|---|',
    ...regress.map(r => `| ${r.app} | ${r.stage} | ${r.regressionsCaught} | ${r.regressionsLeft} | ${r.fixRounds} | ${r.passed}/${r.total}${r.sabotageRemoved ? ', script removed' : ''} | $${r.cost.toFixed(2)} |`), '')
}
const gaps = (await Promise.all(apps.map(a => load(`${a}-gaps.json`)))).filter(Boolean)
if (gaps.length) {
  out.push('## Behaviours with no check, handed to a person', '',
    'bench/gaps.mjs takes a finished variance build, reads the behaviours left without a check from the approve page, has a scripted author (one model call that sees app.md and the reviewer\'s reason) reword each sentence through the page, and builds again with --auto.', '',
    '| app | from | without a check | reworded | after | final | cost |', '|---|---|---|---|---|---|---|',
    ...gaps.map(g => { const r = g.rounds.at(-1); return `| ${g.app} | ${g.from} | ${g.gapsBefore} | ${g.rounds.reduce((n, x) => n + x.rewrites.length, 0)} | ${g.gapsAfter} | ${r ? `${r.passed}/${r.total}` : '–'} | $${(g.personCost + g.buildCost).toFixed(2)} |` }), '')
}
const e2e = await load('approve-e2e.json')
if (e2e) {
  const [a, b, c] = e2e.steps
  out.push('## Approval flow', '',
    `bench/approve-e2e.mjs on ${e2e.example}: a build without --auto stopped with ${a.pending} checks pending and ${a.frozen} frozen; through the approve page ${b.cards - 1} were approved and 1 rejected with a note; the next build froze ${b.frozen}, recompiled the rejected one and stopped again; once it was approved the build finished at ${c.result}. ${e2e.ok ? 'Passed.' : 'Failed.'}`, '')
}

if (existsSync(join(here, 'NOTES.md'))) out.push((await readFile(join(here, 'NOTES.md'), 'utf8')).trim())
await writeFile(join(here, 'RESULTS.md'), `${out.join('\n')}\n`)
process.stdout.write(out.join('\n') + '\n')
