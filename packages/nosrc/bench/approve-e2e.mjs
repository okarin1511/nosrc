#!/usr/bin/env node
// End to end: a build without --auto stops with its new checks pending; verdicts
// posted through the real approve page freeze or reject them; a rejected check is
// recompiled with the person's note; the build finishes once everything is approved.
//
//   node bench/approve-e2e.mjs [example dir, default examples/board]
import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { approveServer } from '../lib/approve.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const example = resolve(process.argv[2] ?? join(here, '..', 'examples', 'board'))
const work = join(here, 'out', 'approve-e2e')
await rm(work, { recursive: true, force: true })
await mkdir(work, { recursive: true })
await cp(join(example, 'app.md'), join(work, 'app.md'))
const paths = { checks: join(work, '.nosrc', 'checks'), pending: join(work, '.nosrc', 'pending') }

const log = []
const build = () => {
  const r = spawnSync('node', [join(here, '..', 'bin', 'nosrc.mjs'), 'build', work], { encoding: 'utf8' })
  if (r.status !== 0 && r.status !== 1 && r.status !== 2) throw new Error(r.stderr)
  process.stdout.write(r.stdout.split('\n').filter(l => !l.startsWith('  ✓')).join('\n'))
  return { status: r.status, out: r.stdout }
}
const list = async dir => (await readdir(dir).catch(() => [])).filter(f => /^[0-9a-f]{8}\.mjs$/.test(f)).map(f => f.slice(0, 8))
const decide = async decideOne => {
  const server = await approveServer(paths)
  try {
    const html = await (await fetch(server.url)).text()
    const cards = [...html.matchAll(/data-id="([0-9a-f]{8})" data-hash="([0-9a-f]{8})"/g)].map(m => ({ id: m[1], hash: m[2] }))
    for (const c of cards) {
      const [verdict, note] = decideOne(c)
      const r = await fetch(`${server.url}verdict`, { method: 'POST', body: JSON.stringify({ ...c, verdict, note }) })
      if (!r.ok) throw new Error(await r.text())
    }
    return cards
  } finally {
    server.close()
  }
}

// 1. A plain build stops at stage 1 with every new check pending, none frozen.
let b = build()
const step1 = { exit: b.status, pending: (await list(paths.pending)).length, frozen: (await list(paths.checks)).length }
log.push(step1)

// 2. Approve all but one; reject that one with a note.
let rejectedId
const cards = await decide(c => {
  if (!rejectedId) { rejectedId = c.id; return ['reject', 'Also check that the text field is empty again afterwards'] }
  return ['approve', '']
})
b = build()
const step2 = {
  cards: cards.length, exit: b.status, compiled: /compiled 1 new check/.test(b.out), frozen: (await list(paths.checks)).length,
  pendingAgain: await list(paths.pending),
}
step2.recompiledRejected = step2.pendingAgain.includes(rejectedId)
log.push(step2)

// 3. Approve the recompiled one; the build now freezes it and finishes.
await decide(() => ['approve', ''])
b = build()
const verdicts = JSON.parse(await readFile(join(paths.checks, 'approvals.json'), 'utf8'))
const step3 = { exit: b.status, frozen: (await list(paths.checks)).length, pending: (await list(paths.pending)).length,
  result: b.out.match(/(\d+\/\d+) behaviours pass/)?.[1], verdicts: Object.keys(verdicts).length }
log.push(step3)

const out = { example: example.split('/').pop(), rejectedId, steps: log,
  ok: step1.exit === 2 && step1.frozen === 0 && step1.pending > 0 && step2.exit === 2 && step2.recompiledRejected
    && step2.frozen === cards.length - 1 && step3.exit === 0 && step3.pending === 0 }
await mkdir(join(here, 'results'), { recursive: true })
await writeFile(join(here, 'results', 'approve-e2e.json'), `${JSON.stringify(out, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(out, null, 2)}\n`)
if (!out.ok) process.exitCode = 1
