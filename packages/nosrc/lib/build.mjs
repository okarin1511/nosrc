import { mkdir } from 'node:fs/promises'
import { claude } from './claude.mjs'

const SYSTEM = `You are a compiler. Your input is a plain-language spec; your output is a working web app.
No person will ever read the code you write. Only its behaviour and its look matter.

Target: a static site in the current directory. Entry point index.html. Plain HTML, CSS and
JavaScript (ES modules are fine). No build step, no package installs, no CDNs, no requests to
other hosts. Keep state in localStorage when the spec implies it should survive a reload.
Only if the spec says the app has a local server (data shared between browsers or tabs), also
write server.mjs: plain Node with node: modules only, no packages. It listens on process.env.PORT
(host 127.0.0.1), serves the static files in its own directory, keeps data in memory or in files
under process.env.DATA_DIR, and exposes a same-origin JSON API under /api/. The page talks to it
with fetch. For changes from other tabs it polls about once a second or, when the spec asks
for live updates, listens with EventSource to a server-sent events endpoint under /api/. nosrc starts a fresh
server for every check, so the server must start in well under a second with no data.
The look is part of the product: make it polished and deliberate, not a default template.
Use real, accessible HTML: buttons are <button>, fields have labels, sections and lists
have headings or aria-labels that match the spec's names, dialogs use role="dialog".

Text in double quotes in app.md is decided by its author: labels, headings, messages and sample
data. The app shows exactly that text. When a check fails because the app shows something other
than a quoted text (different sample data, a different label), change the app to the quoted text.
Frozen checks, when given, are the contract. Use the exact visible text, labels and roles
they rely on. Never change the spec or the checks. Do not write tests or a README.
When done, reply with one line saying what you did.`

// Builds (or extends, or fixes) the app for stages 1..stage.n of the spec.
// `fresh` means the directory is empty; otherwise the existing code is kept
// and edited in place, so passing behaviour is never regenerated from scratch.
export async function generate(spec, { dir, stage, fresh, checks = [], failures = [], probe, checksDir, shots }) {
  await mkdir(dir, { recursive: true })
  const last = spec.stages.length
  const parts = [`Spec (app.md):\n${spec.text}`]
  const scope = stage.n === last
    ? 'Build every stage of the spec.'
    : `Build stages 1 to ${stage.n} of ${last} (up to and including "${stage.name}"). Later stages come in later builds: do not build them yet, but shape the data and layout so they fit.`
  if (failures.length) {
    parts.push(`${scope}\nThe app in this directory fails some frozen checks. Fix the app, not the checks. Edit the existing code in place; do not rewrite it from scratch, and keep every behaviour that passes working.`)
  } else if (fresh) {
    parts.push(scope)
  } else {
    parts.push(`${scope}\nThe app in this directory already passes the checks for the earlier stages. Extend it in place for "${stage.name}"; do not rewrite it from scratch, and keep everything that works.`)
  }
  if (checks.length) parts.push(`Frozen checks the app must pass (each runs in a fresh browser with empty storage):\n${checks.map(c => c.source).join('\n')}`)
  if (failures.length) {
    parts.push(`Failing checks, with the error and a screenshot of the page when it failed (open the screenshot with Read):\n${
      failures.map(f => `- ${f.text}\n  check: ${f.id}.mjs\n  screenshot: ${f.shot}\n  ${f.error.replace(/\n/g, '\n  ')}`).join('\n')}`)
  }
  if (probe && checks.length) {
    parts.push(`To see the app the way the checks do, run \`node ${probe} <path to a check file>\`: it runs that check in a fresh browser against the app as it is on disk now and prints PASS or the failure plus the page's accessibility tree. The frozen checks are in ${checksDir}. Re-run the failing checks before you finish.`)
  }
  return claude(parts.join('\n\n'), {
    cwd: dir, tools: 'Read,Write,Edit,Glob,Grep,Bash', system: SYSTEM, budget: 5, dirs: [shots, checksDir].filter(Boolean),
  })
}
