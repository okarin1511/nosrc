#!/usr/bin/env node
// Behaviours left with no check, handed to a scripted person: copy a finished
// build, read the gaps from the approve page's /state.json, have a stand-in for
// the author reword each sentence (a model call that sees only app.md and the
// reviewer's reason), post it through POST /reword, rebuild with --auto, repeat.
//
//   node bench/gaps.mjs <built dir, e.g. bench/out/recipes-run3> [rounds, default 2]
import { cp, rm, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { approveServer } from '../lib/approve.mjs'
import { claude } from '../lib/claude.mjs'

const PERSON = `You wrote this app's app.md. One behaviour sentence was too vague for anyone to write a
browser check for it; you are told why. Rewrite that one sentence so a person using the app can
verify it exactly: keep what it means, state its setup, and quote the exact visible text to look
for. If the spec does not say what that text is, decide it now in the sentence (for example name
the sample ingredients). Reply with only the new sentence, no bullet, no quotes around it.`

const here = dirname(fileURLToPath(import.meta.url))
const source = resolve(process.argv[2] ?? '')
const rounds = Number(process.argv[3] ?? 2)
if (!existsSync(join(source, '.nosrc', 'build', 'index.html'))) throw new Error('usage: node bench/gaps.mjs <built dir> [rounds]')
const name = basename(source).replace(/-run\d+$/, '')
const work = join(here, 'out', `${name}-gaps`)
await rm(work, { recursive: true, force: true })
await mkdir(work, { recursive: true })
await cp(source, work, { recursive: true })
const paths = { checks: join(work, '.nosrc', 'checks'), pending: join(work, '.nosrc', 'pending'), spec: join(work, 'app.md') }

const state = async () => {
  const s = await approveServer(paths)
  try { return { server: s, ...(await (await fetch(`${s.url}state.json`)).json()) } } catch (e) { s.close(); throw e }
}
const build = () => {
  const r = spawnSync('node', [join(here, '..', 'bin', 'nosrc.mjs'), 'build', work, '--auto'], { encoding: 'utf8' })
  if (![0, 1].includes(r.status)) throw new Error(r.stderr)
  const report = JSON.parse(readFileSync(join(work, '.nosrc', 'report.json')))
  return report
}
const before = await state()
before.server.close()
const out = { app: name, from: basename(source), gapsBefore: before.unchecked.length, rounds: [], personCost: 0, buildCost: 0 }
for (let round = 1; round <= rounds; round++) {
  const s = await state()
  if (!s.unchecked.length) { s.server.close(); break }
  const spec = await readFile(paths.spec, 'utf8')
  const rewrites = []
  try {
    for (const gap of s.unchecked) {
      const r = await claude(`app.md:\n${spec}\n\nThe sentence: ${gap.text}\nWhy no check could be written: ${gap.why}`, { system: PERSON })
      out.personCost += r.cost
      const text = r.text.trim().replace(/^[-*]\s+/, '')
      const ok = await fetch(`${s.server.url}reword`, { method: 'POST', body: JSON.stringify({ id: gap.id, text }) })
      if (!ok.ok) throw new Error(await ok.text())
      rewrites.push({ before: gap.text, why: gap.why, after: text })
    }
  } finally {
    s.server.close()
  }
  const report = build()
  out.buildCost += report.cost
  const after = await state()
  after.server.close()
  out.rounds.push({ round, rewrites, passed: report.passed, total: report.total, gapsAfter: after.unchecked.length, cost: report.cost })
  process.stdout.write(`round ${round}: reworded ${rewrites.length}, now ${report.passed}/${report.total}, ${after.unchecked.length} without a check\n`)
}
const last = await state()
last.server.close()
out.gapsAfter = last.unchecked.length
out.personCost = +out.personCost.toFixed(4)
out.buildCost = +out.buildCost.toFixed(4)
await writeFile(join(here, 'results', `${name}-gaps.json`), `${JSON.stringify(out, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(out, null, 2)}\n`)
