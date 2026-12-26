#!/usr/bin/env node
// Author-decided text: reword one behaviour so it quotes text the current app
// does not show, build again, and record that the new frozen check asserts the
// author's text, fails against the old build and passes against the new one:
// the app moved to the author, not the check to the app.
//
//   node bench/author-text.mjs <built dir> "<phrase in the old sentence>" "<new sentence>" [--as <name>]
import { cp, rm, mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { reword } from '../lib/approve.mjs'
import { readSpec } from '../lib/spec.mjs'
import { runCheck } from '../lib/checks.mjs'
import { serve } from '../lib/serve.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const [src, phrase, sentence, ...rest] = process.argv.slice(2)
const name = rest.includes('--as') ? rest[rest.indexOf('--as') + 1] : `${basename(resolve(src)).replace(/-run\d+$/, '')}-author-text`
const work = join(here, 'out', name)
const before = join(here, 'out', `${name}-before`)
await rm(work, { recursive: true, force: true })
await rm(before, { recursive: true, force: true })
await cp(resolve(src), work, { recursive: true })
await cp(join(resolve(src), '.nosrc', 'build'), before, { recursive: true })
const paths = { spec: join(work, 'app.md'), checks: join(work, '.nosrc', 'checks'), pending: join(work, '.nosrc', 'pending') }

const old = (await readSpec(paths.spec)).behaviors.find(b => b.text.includes(phrase))
if (!old) throw new Error(`no behaviour mentions "${phrase}"`)
await reword(paths, old.id, sentence)
const id = (await readSpec(paths.spec)).behaviors.find(b => b.text === sentence.replace(/\s+/g, ' ').trim()).id

const r = spawnSync('node', [join(here, '..', 'bin', 'nosrc.mjs'), 'build', work, '--auto'], { encoding: 'utf8' })
const report = JSON.parse(await readFile(join(work, '.nosrc', 'report.json'), 'utf8'))
const file = join(paths.checks, `${id}.mjs`)
const frozen = existsSync(file) ? await readFile(file, 'utf8') : null
const quoted = [...sentence.matchAll(/"([^"]+)"/g)].map(m => m[1])

const against = async dir => {
  if (!frozen) return null
  const app = await serve(dir)
  const browser = await chromium.launch()
  try {
    const res = await runCheck(browser, file, app)
    await res.context.close()
    await res.done()
    return res.pass
  } finally {
    await browser.close()
    app.close()
  }
}
const out = {
  from: basename(resolve(src)), old: old.text, sentence,
  checkFrozen: Boolean(frozen), quotedTextInCheck: quoted.filter(q => frozen?.includes(q)).length, quotedText: quoted.length,
  checkOnOldBuild: await against(before), checkOnNewBuild: await against(join(work, '.nosrc', 'build')),
  passed: report.passed, total: report.total, fixRounds: report.stages.reduce((n, s) => n + s.rounds, 0), cost: report.cost,
}
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(join(here, 'results', `${name}.json`), `${JSON.stringify(out, null, 2)}\n`)
process.stdout.write(`${r.stdout.split('\n').filter(l => /^round|froze|! no|behaviours pass/.test(l)).join('\n')}\n${JSON.stringify(out, null, 2)}\n`)
