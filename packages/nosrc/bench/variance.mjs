#!/usr/bin/env node
// A fresh `nosrc build --auto` of an example's app.md in an empty directory
// (new checks, new code), saved as bench/results/<app>-build-<run>.json, so
// runs can be compared for variance.
//
//   node bench/variance.mjs <example dir> <run number>
import { rm, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve, basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { withNames } from '../lib/names.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const [example, run] = process.argv.slice(2)
if (!example || !run) throw new Error('usage: node bench/variance.mjs <example dir> <run number>')
const root = resolve(example)
const name = basename(root)
const work = join(here, 'out', `${name}-run${run}`)
await rm(work, { recursive: true, force: true })
await mkdir(work, { recursive: true })
// Start from app.md as `nosrc new` wrote it: the names section belongs to the first run's checks.
await writeFile(join(work, 'app.md'), withNames(await readFile(join(root, 'app.md'), 'utf8'), []))

const r = spawnSync('node', [join(here, '..', 'bin', 'nosrc.mjs'), 'build', work, '--auto'], { encoding: 'utf8' })
process.stdout.write(r.stdout.split('\n').filter(l => !l.startsWith('  ✓')).join('\n'))
const report = JSON.parse(await readFile(join(work, '.nosrc', 'report.json'), 'utf8'))
await writeFile(join(here, 'results', `${name}-build-${run}.json`), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`\n${name} run ${run}: ${report.passed}/${report.total} · ${report.secs}s · $${report.cost.toFixed(2)}\n`)
