#!/usr/bin/env node
// Proves regression detection: copy a built example, forget that its last
// stage was built, rebuild that stage with a seeded regression (bench/sabotage.mjs
// makes every save a no-op right after generation), and record whether the
// earlier stages' frozen checks catch it and the fix loop repairs it.
//
//   node bench/regress.mjs <example dir>
import { cp, rm, readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { readSpec } from '../lib/spec.mjs'
import { MARK } from './sabotage.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(process.argv[2] ?? '')
if (!existsSync(join(root, '.nosrc', 'build', 'index.html'))) throw new Error('usage: node bench/regress.mjs <built example dir>')
const name = basename(root)
const work = join(here, 'out', `${name}-regress`)
await rm(work, { recursive: true, force: true })
await mkdir(join(work, '.nosrc'), { recursive: true })
await cp(join(root, 'app.md'), join(work, 'app.md'))
for (const d of ['checks', 'build', 'state.json']) await cp(join(root, '.nosrc', d), join(work, '.nosrc', d), { recursive: true })

const spec = await readSpec(join(work, 'app.md'))
const last = spec.stages.length
const state = JSON.parse(await readFile(join(work, '.nosrc', 'state.json'), 'utf8'))
delete state.stages[last]
await writeFile(join(work, '.nosrc', 'state.json'), JSON.stringify(state, null, 2))

const run = spawnSync('node', [join(here, '..', 'bin', 'nosrc.mjs'), 'build', work, '--auto'], {
  encoding: 'utf8',
  env: { ...process.env, NOSRC_AFTER_GENERATE: join(here, 'sabotage.mjs'), NOSRC_SABOTAGE_STAGE: String(last) },
})
process.stdout.write(run.stdout)
if (run.status !== 0 && !existsSync(join(work, '.nosrc', 'report.json'))) throw new Error(run.stderr)

const report = JSON.parse(await readFile(join(work, '.nosrc', 'report.json'), 'utf8'))
const row = report.stages.find(s => s.stage === last)
const html = await readFile(join(work, '.nosrc', 'build', 'index.html'), 'utf8')
const out = {
  app: name, stage: last, seeded: `${MARK} makes localStorage.setItem a no-op`,
  regressionsCaught: row.regressionsIntroduced, regressionsLeft: row.regressionsRemaining,
  fixRounds: row.rounds, passed: report.passed, total: report.total,
  sabotageRemoved: !html.includes(MARK),
  secs: row.secs, cost: row.cost,
}
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(join(here, 'results', `${name}-regress.json`), `${JSON.stringify(out, null, 2)}\n`)
process.stdout.write(`\n${JSON.stringify(out)}\n`)
