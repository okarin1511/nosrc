import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname, delimiter } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const BIN = join(HERE, '..', 'bin', 'nosrc.mjs')
const FAKE = join(HERE, 'fixtures', 'fake-claude')

// nosrc build against fake-claude: every run costs $0.60 and no model is called.
async function app() {
  const root = await mkdtemp(join(tmpdir(), 'nosrc-budget-'))
  await writeFile(join(root, 'app.md'), '# Tiny\n\n## Behaviors\n\n- The page shows the heading "Fake"\n')
  return root
}
const build = (root, ...args) => spawnSync(process.execPath, [BIN, 'build', root, '--auto', ...args], {
  encoding: 'utf8', env: { ...process.env, PATH: `${FAKE}${delimiter}${process.env.PATH}`, FAKE_CLAUDE_COST: '0.6', FAKE_CLAUDE_LOG: join(root, 'runs.log') },
})
const json = async (root, f) => JSON.parse(await readFile(join(root, '.nosrc', f), 'utf8'))
const runs = async root => (await readFile(join(root, 'runs.log'), 'utf8')).trim().split('\n').map(l => JSON.parse(l).system.split(' ').slice(0, 3).join(' '))

test('--budget stops a build cleanly with exit 3 and records what it spent', async () => {
  const root = await app()
  const r = build(root, '--budget', '0.5')
  assert.equal(r.status, 3, r.stderr)
  assert.match(r.stdout, /stopped: the \$0\.50 budget is spent \(\$0\.50\) during "Behaviors"\. 0 of 1 stages finished\./)
  assert.equal(r.stderr, '')
  assert.equal((await json(root, 'state.json')).spent, 0.5)
  assert.deepEqual(await json(root, 'report.json').then(x => [x.stopped, x.budget, x.cost]), ['budget', 0.5, 0.5])
})

test('a build stopped after generating resumes at the checks, without generating again', async () => {
  const root = await app()
  assert.equal(build(root, '--budget', '1').status, 3)
  const { stages } = await json(root, 'state.json')
  assert.deepEqual([stages[1].passed, stages[1].generated], [false, true])
  // The builder ran, then the check compiler was cut short.
  assert.deepEqual(await runs(root), ['You are a', 'You write frozen'])

  await rm(join(root, 'runs.log'))
  const again = build(root, '--budget', '0.3')
  assert.equal(again.status, 3)
  assert.deepEqual(await runs(root), ['You write frozen'])
  assert.equal((await json(root, 'state.json')).spent, 1.3)

  const st = spawnSync(process.execPath, [BIN, 'status', root], { encoding: 'utf8' })
  assert.match(st.stdout, /\$1\.30 spent on builds so far/)
  assert.match(st.stdout, /Behaviors \(stopped part-way/)
})

test('--budget must be a positive number', async () => {
  const r = build(await app(), '--budget', 'lots')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /--budget takes a number of dollars greater than 0/)
})
