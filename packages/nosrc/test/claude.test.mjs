import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, dirname, delimiter } from 'node:path'
import { fileURLToPath } from 'node:url'
import { claude, setBudget, spentSoFar, BudgetSpent } from '../lib/claude.mjs'

const FAKE = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'fake-claude')

test('a budget lowers each run cap to what is left, throws on a run it cut short, and starts no run once spent', async () => {
  const log = join(await mkdtemp(join(tmpdir(), 'nosrc-claude-')), 'log')
  Object.assign(process.env, { PATH: `${FAKE}${delimiter}${process.env.PATH}`, FAKE_CLAUDE_COST: '0.6', FAKE_CLAUDE_LOG: log })
  setBudget(1)
  const r = await claude('first', { budget: 5 })
  assert.equal(r.cost, 0.6)
  await assert.rejects(claude('second', { budget: 5 }), BudgetSpent)
  assert.equal(spentSoFar(), 1)
  await assert.rejects(claude('third'), /the \$1\.00 budget is spent \(\$1\.00\)/)
  const runs = (await readFile(log, 'utf8')).trim().split('\n').map(l => JSON.parse(l))
  assert.deepEqual(runs.map(x => x.cap), [1, 0.4])

  // Without a budget, the per-run cap is the caller's and a run stopped by it still returns.
  setBudget(Infinity)
  const stopped = await claude('own cap', { budget: 0.5 })
  assert.equal(stopped.stopped, 'error_max_budget_usd')
  assert.equal(stopped.cost, 0.5)
})
