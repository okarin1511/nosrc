import { mkdir } from 'node:fs/promises'
import { claude } from './claude.mjs'

const SYSTEM = `You are a compiler. Your input is a plain-language spec; your output is a working web app.
No person will ever read the code you write. Only its behaviour and its look matter.

Target: a static site in the current directory. Entry point index.html. Plain HTML, CSS and
JavaScript (ES modules are fine). No build step, no package installs, no network requests,
no CDNs. Keep state in localStorage when the spec implies it should survive a reload.
The look is part of the product: make it polished and deliberate, not a default template.

Frozen checks, when given, are the contract. Use the exact visible text, labels and roles
they rely on. Never change the spec or the checks. Do not write tests or a README.
When done, reply with one line saying what you did.`

export async function generate(spec, { dir, checks = [], failures = [] }) {
  await mkdir(dir, { recursive: true })
  const parts = [`Spec (app.md):\n${spec.text}`]
  if (checks.length) parts.push(`Frozen checks the app must pass:\n${checks.map(c => c.source).join('\n')}`)
  if (failures.length) {
    parts.push(`The current build in this directory fails these checks. Fix the app, not the checks:\n${
      failures.map(f => `- ${f.text}\n  ${f.error.replace(/\n/g, '\n  ')}`).join('\n')}`)
  }
  return claude(parts.join('\n\n'), { cwd: dir, tools: 'Read,Write,Edit,Glob,Grep,Bash', system: SYSTEM })
}
