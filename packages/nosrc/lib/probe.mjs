import { chromium } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { lintCheck, runCheck } from './checks.mjs'
import { serve } from './serve.mjs'

const MAX_TREE = 6000

// What the check compiler and the builder use to see the app: run a check file
// (or nothing) in a fresh browser and print the result plus the accessibility
// tree of the page where it ended. Never the source.
export async function probe(build, file) {
  const out = s => process.stdout.write(`${s}\n`)
  const app = /^https?:/.test(build) ? build : await serve(build)
  const browser = await chromium.launch()
  let done = async () => {}
  try {
    let page, context
    if (file) {
      const problems = lintCheck(await readFile(resolve(file), 'utf8'))
      if (problems.length) out(`REJECTED: checks may not use ${problems.join(', ')}; it will not be frozen`)
      const r = await runCheck(browser, resolve(file), app)
      ;({ page, context, done } = r)
      out(r.pass ? 'PASS' : `FAIL\n${r.error}`)
    } else {
      const instance = typeof app === 'string' ? { url: app, close: async () => {} } : await app.fresh()
      done = () => instance.close()
      context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      page = await context.newPage()
      await page.goto(instance.url)
    }
    const tree = await page.locator('body').ariaSnapshot({ timeout: 3000 }).catch(e => `(no tree: ${e.message.split('\n')[0]})`)
    out(`\nPage at the end (accessibility tree):\n${tree.length > MAX_TREE ? `${tree.slice(0, MAX_TREE)}\n…(cut)` : tree}`)
    await context.close()
  } finally {
    await done()
    await browser.close()
    if (typeof app !== 'string') app.close()
  }
}
