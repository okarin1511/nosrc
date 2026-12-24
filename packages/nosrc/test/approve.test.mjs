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
