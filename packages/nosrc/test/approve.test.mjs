import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { approveServer, summarize } from '../lib/approve.mjs'

test('summarize keeps the steps and drops the module boilerplate', () => {
  const src = `// sentence\nexport default async ({ page, expect }) => {\n  await page.getByRole('button', { name: 'Send' }).click();\n  await expect(page.getByText('hi')).toBeVisible();\n}\n`
  assert.deepEqual(summarize(src), [`page.getByRole('button', { name: 'Send' }).click()`, `expect(page.getByText('hi')).toBeVisible()`])
})

test('the approve page lists a pending check and a verdict lands in approvals.json', async () => {
  const root = await mkdtemp(join(tmpdir(), 'nosrc-approve-'))
  const paths = { checks: join(root, 'checks'), pending: join(root, 'pending') }
  await mkdir(paths.checks, { recursive: true })
  await mkdir(paths.pending, { recursive: true })
  await writeFile(join(paths.pending, 'abcd1234.mjs'), '// Send adds a message\nexport default async ({ page }) => {}\n')
  await writeFile(join(paths.pending, 'abcd1234.json'), JSON.stringify({ id: 'abcd1234', stage: 1, text: 'Send adds a message', hash: 'h1', pass: true }))
  const server = await approveServer(paths)
  try {
    const html = await (await fetch(server.url)).text()
    assert.match(html, /Send adds a message/)
    assert.match(html, /data-hash="h1"/)
    const r = await fetch(`${server.url}verdict`, { method: 'POST', body: JSON.stringify({ id: 'abcd1234', hash: 'h1', verdict: 'reject', note: 'checks the wrong list' }) })
    assert.equal(r.status, 200)
    const saved = JSON.parse(await readFile(join(paths.checks, 'approvals.json'), 'utf8'))
    assert.equal(saved.abcd1234.verdict, 'reject')
    assert.equal(saved.abcd1234.note, 'checks the wrong list')
    assert.equal((await fetch(`${server.url}verdict`, { method: 'POST', body: '{"id":"../x","verdict":"approve"}' })).status, 400)
  } finally {
    server.close()
  }
})

test('behaviours without a check are listed; rewording updates app.md, a hand-written check is frozen', async () => {
  const { uncheckedBehaviours, reword, handCheck } = await import('../lib/approve.mjs')
  const { readSpec } = await import('../lib/spec.mjs')
  const root = await mkdtemp(join(tmpdir(), 'nosrc-gaps-'))
  const paths = { checks: join(root, '.nosrc', 'checks'), pending: join(root, '.nosrc', 'pending'), spec: join(root, 'app.md') }
  await mkdir(paths.checks, { recursive: true })
  await writeFile(paths.spec, '# A\n\n## Behaviors\n\n### Stage 1: Core\n- It shows its ingredients\n- It has a "Send" button\n')
  const [vague, send] = (await readSpec(paths.spec)).behaviors
  await writeFile(join(root, '.nosrc', 'unchecked.json'), JSON.stringify({ [vague.id]: { why: 'review: which ingredients?' } }))
  assert.deepEqual((await uncheckedBehaviours(paths)).map(u => [u.text, u.why]),
    [['It shows its ingredients', 'review: which ingredients?'], ['It has a "Send" button', 'no check was compiled for it']])

  await reword(paths, vague.id, 'The "Pancakes" detail lists "Flour"')
  const after = await readSpec(paths.spec)
  assert.deepEqual(after.behaviors.map(b => b.text), ['The "Pancakes" detail lists "Flour"', 'It has a "Send" button'])
  assert.equal(after.stages[0].name, 'Stage 1: Core')

  await assert.rejects(handCheck(paths, send.id, `export default async ({ page }) => { await page.locator('#send').click() }`), /CSS/)
  await handCheck(paths, send.id, `export default async ({ page, expect }) => {\n  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeVisible()\n}`)
  assert.match(await readFile(join(paths.checks, `${send.id}.mjs`), 'utf8'), /^\/\/ It has a "Send" button\n/)
  assert.equal(JSON.parse(await readFile(join(paths.checks, 'approvals.json'), 'utf8'))[send.id].note, 'written by hand')
  assert.deepEqual((await uncheckedBehaviours(paths)).map(u => u.text), ['The "Pancakes" detail lists "Flour"'])
})
