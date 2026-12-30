import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { parseSpec, stageKey } from '../lib/spec.mjs'
import { appStatus, formatStatus, changeSummary } from '../lib/status.mjs'

const BIN = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'nosrc.mjs')
const BUILT = '# Board\n\n## Behaviors\n\n### Stage 1: Core\n- passes\n- fails\n- removed later\n\n### Stage 2: More\n- waits\n'
const NOW = '# Board\n\n## Behaviors\n\n### Stage 1: Core\n- passes\n- fails\n\n### Stage 2: More\n- waits\n- vague\n- brand new\n'

// An app built from BUILT whose app.md was then edited to NOW: one behaviour removed, two added.
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'nosrc-status-'))
  const nosrc = join(root, '.nosrc')
  const paths = { checks: join(nosrc, 'checks'), pending: join(nosrc, 'pending'), state: join(nosrc, 'state.json'), report: join(nosrc, 'report.json') }
  await mkdir(paths.checks, { recursive: true })
  await mkdir(paths.pending, { recursive: true })
  const before = parseSpec(BUILT), spec = parseSpec(NOW)
  const id = t => spec.behaviors.find(b => b.text === t)?.id ?? before.behaviors.find(b => b.text === t).id
  for (const t of ['passes', 'fails', 'removed later']) await writeFile(join(paths.checks, `${id(t)}.mjs`), `// ${t}\nexport default async () => {}\n`)
  await writeFile(join(paths.pending, `${id('waits')}.mjs`), '// waits\nexport default async () => {}\n')
  await writeFile(join(nosrc, 'unchecked.json'), JSON.stringify({ [id('vague')]: { text: 'vague', why: 'review: which one?' } }))
  await writeFile(paths.state, JSON.stringify({ stages: { 1: { key: stageKey(before, 1), passed: false }, 2: { key: stageKey(before, 2), awaiting: true } }, spent: 1.234 }))
  await writeFile(paths.report, JSON.stringify({ cmd: 'build', cost: 0.5, passing: [id('passes')], failing: [{ id: id('fails') }] }))
  await writeFile(join(root, 'app.md'), NOW)
  return { root, paths, spec }
}

test('status says where each behaviour stands and what changed, from .nosrc alone', async () => {
  const { paths, spec } = await fixture()
  const st = await appStatus(spec, paths)
  assert.deepEqual(st.stages.map(s => [s.name, s.built]), [['Stage 1: Core', 'changed since the last build'], ['Stage 2: More', 'changed since the last build']])
  assert.deepEqual(st.stages.flatMap(s => s.behaviors.map(b => [b.text, b.status])),
    [['passes', 'passing'], ['fails', 'failing'], ['waits', 'pending'], ['vague', 'unchecked'], ['brand new', 'new']])
  assert.deepEqual(st.removed.map(r => r.text), ['removed later'])
  assert.equal(st.spent, 1.234)

  const text = formatStatus(spec, st)
  assert.match(text, /^Board: 5 behaviours in 2 stages · \$1\.23 spent on builds so far/)
  assert.match(text, /\? vague {2}\(no check: review: which one\?\)/)
  assert.match(text, /deletes its check:\n {2}- removed later/)
  assert.match(text, /2 frozen \(1 passing, 1 failing\) · 1 waiting for approval · 1 with no check · 1 new · 1 removed · no model calls$/)
  assert.equal(changeSummary(st), 'since the last build: 1 behaviour needs a check; 1 check is deleted (no longer in app.md); stages 1, 2 changed and run again')
})

test('an unchanged stage keeps its result, and a never-built app has no change summary', async () => {
  const spec = parseSpec(BUILT)
  const root = await mkdtemp(join(tmpdir(), 'nosrc-status-'))
  const paths = { checks: join(root, 'checks'), pending: join(root, 'pending'), state: join(root, 'state.json'), report: join(root, 'report.json') }
  let st = await appStatus(spec, paths)
  assert.deepEqual(st.stages.map(s => s.built), ['not built', 'not built'])
  assert.equal(changeSummary(st), '')
  await writeFile(paths.state, JSON.stringify({ stages: { 1: { key: stageKey(spec, 1), passed: true } } }))
  st = await appStatus(spec, paths)
  assert.deepEqual(st.stages.map(s => s.built), ['passed', 'not built'])
  assert.equal(changeSummary(st), 'since the last build: 4 behaviours need checks')
})

test('nosrc status prints it with no model calls', async () => {
  const { root } = await fixture()
  // An empty PATH: if status tried to run claude, it would fail.
  const r = spawnSync(process.execPath, [BIN, 'status', root], { encoding: 'utf8', env: { PATH: '' } })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /Stage 2: More \(changed since the last build\)\n {2}… waits {2}\(waiting for approval\)/)
  assert.match(r.stdout, /\+ brand new {2}\(new: the next build compiles a check\)/)
})
