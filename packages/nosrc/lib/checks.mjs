import { readFile, writeFile, readdir, rm, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium, expect } from '@playwright/test'
import { claude } from './claude.mjs'
import { reviewChecks } from './review.mjs'

const CHECK_TIMEOUT_MS = 20_000
const PARALLEL = 6
const TIMED = /\bwithin \d+\s*(?:ms|milliseconds?)\b/i
const TIMED_RUNS = 3
const PROBE = join(dirname(fileURLToPath(import.meta.url)), 'probe.mjs')

// A check may only drive the page the way a person would. Anything that could
// read the app's source or storage would make it a white-box test.
const FORBIDDEN = [
  [/\bimport\b|\brequire\s*\(/, 'imports'],
  [/\bprocess\.|\bfetch\s*\(|page\.request|\bfs\b/, 'Node or network access'],
  [/\.evaluate\w*\s*\(|\.\$\$?\(|addInitScript|localStorage|sessionStorage/, 'reading the page from inside'],
  [/locator\(\s*['"`]\s*(?![^'"`]*(?:role=|text=))/, 'CSS or XPath selectors'],
  [/getByTestId/, 'test ids'],
]

export function lintCheck(source) {
  return FORBIDDEN.filter(([re]) => re.test(source.replace(/^\/\/.*$/gm, ''))).map(([, why]) => why)
}

const SYSTEM = `You write frozen browser checks for an app you cannot see the source of.
Each behaviour sentence becomes one Playwright check module:

export default async ({ page, expect, newPage }) => {
  // steps a person would take, then assertions
}

The page is already open at the app's start URL with empty storage (a fresh visit).
When the behaviour involves a second browser tab ("the second tab"), \`const second = await newPage()\`
opens one at the start URL with its own empty storage, against the same app server.
Changes from another tab can take a few seconds to show: rely on expect's retries
(toBeVisible({ timeout: 8000 })), never on fixed sleeps.
Drive it only through what a person sees: page.getByRole, getByLabel, getByText,
getByPlaceholder, and locators chained from those (filter({ hasText }), nth, first).
Never use CSS selectors, XPath, test ids, page.evaluate or storage: the code is regenerated often.
page.reload() is how to test that something survives a reload.

The checks are the contract the app is rebuilt against, so they must be right:
- Assert exactly what the sentence says, nothing more. Quoted text in the sentence wins
  over whatever the app shows; if the app disagrees with the sentence, the check fails and
  the app gets fixed. Never weaken a check to make it pass.
- Use the running app only to learn what the sentence leaves open: which role a control has,
  how a list or panel is labelled, where a count appears. When the app does not have the
  control yet, use the role and name the sentence implies (a "Send" button is
  getByRole('button', { name: 'Send' })).
- Locate by name with exact: true (getByRole('combobox', { name: 'Category', exact: true }),
  getByLabel('Amount', { exact: true })). Without it the name is a case-insensitive substring,
  so "Category" also finds a "Filter by category" control in another build. Leave exact off
  only for a control whose name carries changing content, like a reaction button "👍 2".
- Avoid strict-mode ambiguity: the same text often appears in several places (a heading and a
  list item, a message and a search result). Scope locators to a region, list, dialog or
  article, use exact: true, or getByRole with a name.
- Lock only what the sentence (or the spec) names. The app is rebuilt from app.md alone, so a
  detail you copy from the current app that the spec never states (a heading level, an
  unnamed container's label, exact punctuation) is a hidden requirement a rebuild can miss.
  Prefer getByRole with a name from the spec, and leave out \`level\`.
- A select's current choice is checked with toHaveValue or toHaveText on the selected option
  via getByRole('combobox', ...) and expect(...).toHaveValue(...), never with CSS like option:checked.
- Do the setup the sentence describes yourself (send the message, create the item); never rely
  on another check having run.

Tool: \`node probe.mjs <file.mjs>\` runs a check file against the running app in a fresh browser
and prints PASS or the failure, then the accessibility tree of the page where it ended.
\`node probe.mjs\` alone prints the start page's tree. Write scratch files to explore a flow
(steps without assertions), then probe them. Probe every check you write. When a check fails,
decide whether the check is wrong (your guess at a name or flow, strict-mode ambiguity,
a Playwright mistake): fix it; or the app is wrong (the sentence's behaviour is missing or
different): keep the check as it is. Reply at the end with one line per check: id, PASS or
FAIL, and for FAIL why the app is wrong.`

// Checks are compiled black-box, from the behaviour text and what the running
// app shows, never from its source: the compiler can only run probe.mjs, which
// drives the app in a browser. Once written they are frozen: the code is
// rebuilt to satisfy them, not the other way round.
//
// Unless `auto`, a compiled check is not frozen yet: it waits in .nosrc/pending/
// with a screenshot until a person approves it (`nosrc approve`). Verdicts live in
// .nosrc/checks/approvals.json, keyed by check id and the hash of its source.
export async function compileChecks(spec, behaviors, paths, app, { auto = true } = {}) {
  await mkdir(paths.checks, { recursive: true })
  const humanRejected = await applyApprovals(paths)
  const live = new Set(spec.behaviors.map(b => `${b.id}.mjs`))
  const stale = (await readdir(paths.checks)).filter(f => f.endsWith('.mjs') && !live.has(f))
  await Promise.all(stale.map(f => rm(join(paths.checks, f))))

  const has = b => existsSync(join(paths.checks, `${b.id}.mjs`)) || existsSync(join(paths.pending, `${b.id}.mjs`))
  const missing = behaviors.filter(b => !has(b))
  const out = { compiled: 0, pending: 0, rejected: [], tokens: 0, cost: 0 }
  const waiting = () => behaviors.filter(b => existsSync(join(paths.pending, `${b.id}.mjs`))).length
  if (!missing.length) { out.pending = waiting(); return out }

  const work = join(paths.work, 'checks')
  await rm(paths.work, { recursive: true, force: true })
  await mkdir(work, { recursive: true })
  await writeProbe(paths.work, app.root ?? app)

  const earlier = (await readChecks(spec.behaviors.filter(b => !missing.includes(b) && existsSync(join(paths.checks, `${b.id}.mjs`))), paths.checks))
    .slice(-6)
  const prompt = [
    `App spec (app.md):\n${spec.text}`,
    earlier.length ? `Some checks already frozen for this app, for consistent naming:\n${earlier.map(c => c.source).join('\n')}` : '',
    `Write one check per behaviour below, each to the file named before it:\n${
      missing.map(b => `checks/${b.id}.mjs: ${b.text}${humanRejected.has(b.id) ? `\n  (a person rejected the previous check for this: ${humanRejected.get(b.id)})` : ''}`).join('\n')}`,
  ].filter(Boolean).join('\n\n')
  const session = async text => {
    const r = await claude(text, {
      cwd: paths.work, system: SYSTEM, tools: 'Bash,Write,Edit', allow: ['Bash(node probe.mjs:*)', 'Write', 'Edit'], budget: 4,
    })
    out.tokens += r.tokens
    out.cost += r.cost
  }
  // Lint, then an app-blind review against the sentence; only checks that pass both are frozen.
  const freeze = async todo => {
    const rejected = [], drafts = []
    for (const b of todo) {
      const draft = join(work, `${b.id}.mjs`)
      if (!existsSync(draft)) { rejected.push({ ...b, why: 'not written' }); continue }
      const source = (await readFile(draft, 'utf8')).replace(/^\/\/ .*\n/, '')
      const problems = lintCheck(source)
      if (problems.length) { rejected.push({ ...b, why: `uses ${problems.join(', ')}` }); continue }
      drafts.push({ ...b, source })
    }
    const review = await reviewChecks(spec.text, drafts, humanRejected)
    out.tokens += review.tokens
    out.cost += review.cost
    const flagged = new Map(review.flagged.map(f => [f.id, f.why]))
    for (const d of drafts) {
      if (flagged.has(d.id)) { rejected.push({ ...d, why: `review: ${flagged.get(d.id)}` }); continue }
      const body = `// ${d.text}\n${d.source.trim()}\n`
      if (auto) await writeFile(join(paths.checks, `${d.id}.mjs`), body)
      else await stagePending(paths, d, body, app)
      out.compiled++
    }
    return rejected
  }
  await session(prompt)
  let rejected = await freeze(missing)
  // One retry for checks that were not written, broke the black-box rules or failed review.
  if (rejected.length) {
    await session(`${prompt}\n\nThese checks were not accepted. Rewrite each one and probe it:\n${
      rejected.map(b => `checks/${b.id}.mjs (${b.why}): ${b.text}`).join('\n')}`)
    rejected = await freeze(rejected)
  }
  out.rejected = rejected
  await recordUnchecked(paths, rejected)
  out.pending = waiting()
  return out
}

// Behaviours whose check was rejected twice have no check at all. Their reasons are
// kept in .nosrc/unchecked.json so `nosrc approve` can hand them to a person.
async function recordUnchecked(paths, rejected) {
  const file = join(paths.checks, '..', 'unchecked.json')
  const known = existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {}
  for (const b of rejected) known[b.id] = { text: b.text, stage: b.stage, why: b.why }
  await writeFile(file, `${JSON.stringify(known, null, 2)}\n`)
}

export const sourceHash = s => createHash('sha1').update(s).digest('hex').slice(0, 8)

// A pending check is run once against the current build, so the person
// approving it sees what it did: PASS or the failure, and the page at the end.
async function stagePending(paths, b, body, app) {
  await mkdir(paths.pending, { recursive: true })
  const file = join(paths.pending, `${b.id}.mjs`)
  await writeFile(file, body)
  const browser = await chromium.launch()
  try {
    const r = await runCheck(browser, file, app, join(paths.pending, `${b.id}.png`))
    await r.context.close()
    await r.done()
    await writeFile(join(paths.pending, `${b.id}.json`), JSON.stringify({
      id: b.id, stage: b.stage, text: b.text, hash: sourceHash(body), pass: r.pass, error: r.error ?? null,
    }, null, 2))
  } finally {
    await browser.close()
  }
}

export async function readApprovals(paths) {
  const file = join(paths.checks, 'approvals.json')
  return existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {}
}

// Approved pending checks are frozen; rejected ones are dropped and their note
// goes to the compiler with the next attempt. A verdict only counts for the exact
// source it was given on.
async function applyApprovals(paths) {
  const rejected = new Map()
  if (!existsSync(paths.pending)) return rejected
  const verdicts = await readApprovals(paths)
  for (const f of (await readdir(paths.pending)).filter(f => f.endsWith('.mjs'))) {
    const id = f.slice(0, -4)
    const body = await readFile(join(paths.pending, f), 'utf8')
    const v = verdicts[id]
    if (!v || v.hash !== sourceHash(body)) continue
    if (v.verdict === 'approve') await writeFile(join(paths.checks, f), body)
    else rejected.set(id, v.note || 'no reason given')
    for (const ext of ['.mjs', '.png', '.json']) await rm(join(paths.pending, `${id}${ext}`), { force: true })
  }
  return rejected
}

// `node probe.mjs` in dir runs lib/probe.mjs against the build in `build`
// (a directory, served fresh on each probe) or a URL.
export async function writeProbe(dir, build) {
  await mkdir(dir, { recursive: true })
  const file = join(dir, 'probe.mjs')
  await writeFile(file, `import { probe } from ${JSON.stringify(pathToFileURL(PROBE).href)}\nawait probe(${JSON.stringify(build)}, process.argv[2])\n`)
  return file
}

export async function readChecks(behaviors, dir) {
  return Promise.all(behaviors.map(async b => ({ ...b, source: await readFile(join(dir, `${b.id}.mjs`), 'utf8') })))
}

// A served app (lib/serve.mjs) or, for older callers, a plain URL.
const asApp = app => typeof app === 'string' ? { fresh: async () => ({ url: app, close: async () => {} }) } : app

// Runs one check module against a fresh copy of the app (its own server process
// when the app has one) in a fresh browser context with empty storage.
// `newPage()` opens a second tab with its own storage against the same app.
export async function runCheck(browser, file, app, shot) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  page.setDefaultTimeout(5_000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const extra = []
  let instance
  const done = async () => {
    for (const c of extra) await c.close().catch(() => {})
    await instance?.close()
  }
  try {
    instance = await asApp(app).fresh()
    const url = instance.url
    const newPage = async () => {
      const c = await browser.newContext({ viewport: { width: 1280, height: 800 } })
      extra.push(c)
      const p = await c.newPage()
      p.setDefaultTimeout(5_000)
      p.on('pageerror', e => errors.push(e.message))
      await p.goto(url)
      return p
    }
    const mod = await import(`${pathToFileURL(file).href}?t=${Date.now()}`)
    await page.goto(url)
    let timer
    await Promise.race([
      mod.default({ page, expect, newPage }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${CHECK_TIMEOUT_MS}ms`)), CHECK_TIMEOUT_MS) }),
    ]).finally(() => clearTimeout(timer))
    return { pass: true, page, context, done }
  } catch (e) {
    const pageErrors = errors.length ? `\nPage errors: ${errors.slice(0, 3).join(' | ')}` : ''
    return { pass: false, error: `${e.message.split('\n').slice(0, 8).join('\n')}${pageErrors}`, page, context, done }
  } finally {
    if (shot) await page.screenshot({ path: shot }).catch(() => {})
  }
}

export async function runChecks(behaviors, dir, app, shots) {
  await mkdir(shots, { recursive: true })
  const browser = await chromium.launch()
  try {
    const results = new Array(behaviors.length)
    let next = 0
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
      while (next < behaviors.length) {
        const i = next++
        const b = behaviors[i]
        const file = join(dir, `${b.id}.mjs`)
        if (!existsSync(file)) { results[i] = { ...b, pass: false, error: 'no frozen check (it could not be compiled)', nocheck: true }; continue }
        const shot = join(shots, `${b.id}.png`)
        // A sentence with a time bound in milliseconds must hold every time: a slower
        // mechanism (polling) can meet the bound by luck once, rarely three times in a row.
        const tries = TIMED.test(b.text) ? TIMED_RUNS : 1
        let r
        for (let t = 1; t <= tries; t++) {
          r = await runCheck(browser, file, app, shot)
          await r.context.close()
          await r.done()
          if (!r.pass) { if (tries > 1) r.error = `failed on run ${t} of ${tries} (timed behaviour): ${r.error}`; break }
        }
        results[i] = { ...b, pass: r.pass, error: r.error, shot }
      }
    }))
    return results
  } finally {
    await browser.close()
  }
}
