#!/usr/bin/env node
// Smoke test of the published package without publishing it: npm pack, install
// the tarball into an empty project in a temp dir, and run the installed `nosrc`
// through npx. No model calls: it checks the CLI starts, `nosrc names` and `nosrc status`
// read an example, and `nosrc check` runs the board example's frozen checks in Chromium
// (against a blank page, so 0 of 7 must pass).
//
//   node scripts/pack-smoke.mjs
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtemp, mkdir, cp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = await mkdtemp(join(tmpdir(), 'nosrc-pack-'))
const run = (cmd, args, cwd, ok = [0]) => {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8' })
  if (!ok.includes(r.status)) throw new Error(`${cmd} ${args.join(' ')} exited ${r.status}\n${r.stdout}\n${r.stderr}`)
  return r.stdout
}
try {
  const tarball = join(tmp, execFileSync('npm', ['pack', '--silent', '--pack-destination', tmp], { cwd: pkg, encoding: 'utf8' }).trim().split('\n').pop())
  const project = join(tmp, 'project')
  await mkdir(project)
  await writeFile(join(project, 'package.json'), '{ "name": "smoke", "private": true }\n')
  run('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], project)

  assert.match(run('npx', ['--no-install', 'nosrc'], project), /nosrc new "<idea>" <dir>/)
  process.stdout.write('ok: npx nosrc prints its usage\n')

  const board = join(project, 'board')
  await cp(join(pkg, 'examples', 'board', 'app.md'), join(board, 'app.md'))
  await cp(join(pkg, 'examples', 'board', '.nosrc', 'checks'), join(board, '.nosrc', 'checks'), { recursive: true })
  assert.match(run('npx', ['--no-install', 'nosrc', 'names', board], project), /names? the checks rely on/)
  process.stdout.write('ok: nosrc names reads the board example\n')
  assert.match(run('npx', ['--no-install', 'nosrc', 'status', board], project), /7 frozen \(7 not in the last run\) · no model calls/)
  process.stdout.write('ok: nosrc status reads the board example\n')

  const blank = join(project, 'blank')
  await mkdir(blank)
  await writeFile(join(blank, 'index.html'), '<!doctype html><title>blank</title><h1>Nothing here</h1>\n')
  assert.match(run('npx', ['--no-install', 'nosrc', 'check', board, '--app', blank], project, [1]), /0\/7 behaviours pass/)
  process.stdout.write('ok: nosrc check runs 7 frozen checks in Chromium; a blank page passes 0 of 7\n')
} finally {
  await rm(tmp, { recursive: true, force: true })
}
