#!/usr/bin/env node
import { readFile, writeFile, rm, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { readSpec } from '../lib/spec.mjs'
import { generate } from '../lib/build.mjs'
import { compileChecks, readChecks, runChecks } from '../lib/checks.mjs'
import { serve } from '../lib/serve.mjs'
import { expandIdea } from '../lib/new.mjs'

const MAX_ROUNDS = 4
const say = s => process.stdout.write(`${s}\n`)

const USAGE = `nosrc — your app is its spec; code is a build artifact.

  nosrc new "<idea>" <dir>   write dir/app.md from a one-line idea: pages, data, staged behaviours
  nosrc build [dir]     build the app from dir/app.md until every behaviour passes
  nosrc rebuild [dir]   delete the generated code, then build it again from scratch
  nosrc check [dir]     run the frozen checks against the current build`

async function newApp(idea, dir) {
  if (!idea || !dir) throw new Error('usage: nosrc new "<one-line idea>" <dir>')
  const spec = join(resolve(dir), 'app.md')
  if (existsSync(spec)) throw new Error(`${spec} already exists`)
  say(`expanding "${idea}" into app.md…`)
  const r = await expandIdea(idea)
  await mkdir(resolve(dir), { recursive: true })
  await writeFile(spec, r.text)
  for (const s of r.spec.stages) say(`  ${s.name}: ${s.behaviors.length} behaviours`)
  say(`${r.spec.behaviors.length} behaviours in ${r.spec.stages.length} stages · $${r.cost.toFixed(2)} · ${spec}`)
  if (r.problems.length) say(`warning: ${r.problems.join('; ')}`)
}

async function main([cmd, dir = '.', ...rest]) {
  if (cmd === 'new') return newApp(dir === '.' ? undefined : dir, rest[0])
  if (!['build', 'rebuild', 'check'].includes(cmd)) return say(USAGE)
  const root = resolve(dir)
  const paths = {
    spec: join(root, 'app.md'),
    build: join(root, '.nosrc', 'build'),
    checks: join(root, '.nosrc', 'checks'),
    shots: join(root, '.nosrc', 'shots'),
    state: join(root, '.nosrc', 'state.json'),
  }
  if (!existsSync(paths.spec)) throw new Error(`no app.md in ${root}`)
  const spec = await readSpec(paths.spec)
  if (!spec.behaviors.length) throw new Error('app.md has no "## Behaviors" list, so nothing can be checked')

  if (cmd === 'rebuild') await rm(paths.build, { recursive: true, force: true })
  await mkdir(join(root, '.nosrc'), { recursive: true })
  const state = existsSync(paths.state) ? JSON.parse(await readFile(paths.state, 'utf8')) : {}
  const started = Date.now()
  const spent = { tokens: 0, cost: 0 }
  const add = r => { spent.tokens += r.tokens; spent.cost += r.cost }

  const frozen = async () => (await readChecks(
    { behaviors: spec.behaviors.filter(b => existsSync(join(paths.checks, `${b.id}.mjs`))) }, paths.checks))

  if (cmd !== 'check' && (!existsSync(join(paths.build, 'index.html')) || state.spec !== spec.hash)) {
    say(`compiling ${spec.behaviors.length} behaviours into an app…`)
    add(await generate(spec, { dir: paths.build, checks: await frozen() }))
  }

  const server = await serve(paths.build)
  try {
    if (cmd !== 'check') {
      const c = await compileChecks(spec, paths.checks, server.url)
      add(c)
      if (c.compiled) say(`froze ${c.compiled} new check${c.compiled > 1 ? 's' : ''}`)
    }
    let results
    for (let round = 1; ; round++) {
      results = await runChecks(spec, paths.checks, server.url, paths.shots)
      const failed = results.filter(r => !r.pass)
      say(`\nround ${round}: ${results.length - failed.length}/${results.length} behaviours pass`)
      for (const r of results) say(`  ${r.pass ? '✓' : '✗'} ${r.text}`)
      if (!failed.length || cmd === 'check' || round === MAX_ROUNDS) break
      say('fixing…')
      add(await generate(spec, { dir: paths.build, checks: await frozen(), failures: failed }))
    }
    await writeFile(paths.state, JSON.stringify({ spec: spec.hash }, null, 2))
    const secs = ((Date.now() - started) / 1000).toFixed(0)
    say(`\n${secs}s · ${spent.tokens.toLocaleString()} output tokens · $${spent.cost.toFixed(2)} · app at ${paths.build}/index.html`)
    if (results.some(r => !r.pass)) {
      for (const r of results.filter(r => !r.pass)) say(`\n✗ ${r.text}\n  ${r.error.replace(/\n/g, '\n  ')}`)
      process.exitCode = 1
    }
  } finally {
    server.close()
  }
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write(`nosrc: ${e.message}\n`)
  process.exitCode = 1
})
