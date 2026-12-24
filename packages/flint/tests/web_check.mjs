// Loads the particle demo in headless Chrome, times Flint (WASM) against the same step in JS, and screenshots it.
// Usage: node packages/flint/tests/web_check.mjs out.png
import { chromium } from '@playwright/test'
import { serve } from '../../nosrc/lib/serve.mjs'
import { fileURLToPath } from 'node:url'
const srv = await serve(fileURLToPath(new URL('../examples/web', import.meta.url)))
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
await page.goto(srv.url)
await page.waitForFunction(() => window.ready, null, { timeout: 30000 })
const b = await page.evaluate(() => window.bench(300))
await page.waitForTimeout(2500)
await page.screenshot({ path: process.argv[2] })
process.stdout.write(JSON.stringify({ ...b, speedup: b.js / b.flint, errors }) + '\n')
await browser.close(); srv.close()
