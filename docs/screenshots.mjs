#!/usr/bin/env node
// Screenshots of a built app in real states: runs the frozen checks whose
// sentence contains each phrase and saves the page where each check ended.
//
//   node docs/screenshots.mjs <app dir> <out dir> "<phrase>=<name>" ...
import { mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { readSpec } from '../packages/nosrc/lib/spec.mjs'
import { runCheck } from '../packages/nosrc/lib/checks.mjs'
import { serve } from '../packages/nosrc/lib/serve.mjs'

const [dir, out, ...wanted] = process.argv.slice(2)
const root = resolve(dir)
const spec = await readSpec(join(root, 'app.md'))
await mkdir(out, { recursive: true })
const app = await serve(join(root, '.nosrc', 'build'))
const browser = await chromium.launch()
try {
  for (const w of wanted) {
    const [phrase, name] = w.split('=')
    const b = spec.behaviors.find(x => x.text.includes(phrase))
    if (!b) throw new Error(`no behaviour mentions "${phrase}"`)
    const shot = join(out, `${name}.png`)
    const r = await runCheck(browser, join(root, '.nosrc', 'checks', `${b.id}.mjs`), app, shot)
    await r.context.close()
    await r.done()
    process.stdout.write(`${r.pass ? 'PASS' : 'FAIL'} ${name}.png  ${b.text}\n`)
  }
} finally {
  await browser.close()
  app.close()
}
