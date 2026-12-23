import { readFile, writeFile, readdir, rm, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, expect } from '@playwright/test'
import { claude } from './claude.mjs'

const CHECK_TIMEOUT_MS = 20_000

const SYSTEM = `You turn one sentence describing app behaviour into one Playwright check.
Reply with only a JavaScript module, no prose, no code fences:

export default async ({ page, expect }) => {
  // steps
}

The page is already open at the app's start URL with empty storage.
Use only what a person can see: page.getByRole, getByLabel, getByText, getByPlaceholder.
Never use CSS selectors, XPath or test ids: you cannot see the source and it is regenerated often.
Assert exactly what the sentence says and nothing more. Prefer exact visible text in assertions.`

const strip = s => s.trim().replace(/^```\w*\n?/, '').replace(/\n?```$/, '').trim()

// Checks are compiled black-box, from the behaviour text and what the running
// app shows, never from its source. Once written they are frozen: the code is
// rebuilt to satisfy them, not the other way round.
export async function compileChecks(spec, dir, url) {
  await mkdir(dir, { recursive: true })
  const live = new Set(spec.behaviors.map(b => `${b.id}.mjs`))
  const stale = (await readdir(dir)).filter(f => f.endsWith('.mjs') && !live.has(f))
  await Promise.all(stale.map(f => rm(join(dir, f))))

  const missing = spec.behaviors.filter(b => !existsSync(join(dir, `${b.id}.mjs`)))
  if (!missing.length) return { compiled: 0, tokens: 0, cost: 0 }

  const snapshot = await ariaSnapshot(url)
  const results = await Promise.all(missing.map(async b => {
    const r = await claude(
      `App spec:\n${spec.text}\n\nWhat the app currently shows (accessibility tree):\n${snapshot}\n\nBehaviour to check:\n${b.text}`,
      { system: SYSTEM })
    await writeFile(join(dir, `${b.id}.mjs`), `// ${b.text}\n${strip(r.text)}\n`)
    return r
  }))
  return {
    compiled: missing.length,
    tokens: results.reduce((n, r) => n + r.tokens, 0),
    cost: results.reduce((n, r) => n + r.cost, 0),
  }
}

async function ariaSnapshot(url) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    await page.goto(url)
    return await page.locator('body').ariaSnapshot()
  } finally {
    await browser.close()
  }
}

export async function readChecks(spec, dir) {
  return Promise.all(spec.behaviors.map(async b => ({ ...b, source: await readFile(join(dir, `${b.id}.mjs`), 'utf8') })))
}

export async function runChecks(spec, dir, url, shots) {
  await mkdir(shots, { recursive: true })
  const browser = await chromium.launch()
  try {
    return await Promise.all(spec.behaviors.map(async b => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      try {
        const mod = await import(`${pathToFileURL(join(dir, `${b.id}.mjs`)).href}?t=${Date.now()}`)
        await page.goto(url)
        await Promise.race([
          mod.default({ page, expect }),
          new Promise((_, reject) => setTimeout(() => reject(new Error(`timed out after ${CHECK_TIMEOUT_MS}ms`)), CHECK_TIMEOUT_MS)),
        ])
        return { ...b, pass: true }
      } catch (e) {
        const pageErrors = errors.length ? `\nPage errors: ${errors.join(' | ')}` : ''
        return { ...b, pass: false, error: `${e.message.split('\n').slice(0, 6).join('\n')}${pageErrors}` }
      } finally {
        await page.screenshot({ path: join(shots, `${b.id}.png`) }).catch(() => {})
        await context.close()
      }
    }))
  } finally {
    await browser.close()
  }
}
