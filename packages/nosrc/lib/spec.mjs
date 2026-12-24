import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 8)

// app.md is the only source file. Everything under "## Behaviors" is a
// bullet list of things a person would check by using the app; each one
// becomes a frozen, black-box check keyed by the hash of its text.
export async function readSpec(path) {
  const text = await readFile(path, 'utf8')
  const start = text.search(/^## Behaviors\s*$/m)
  const section = start < 0 ? '' : text.slice(start).replace(/^## Behaviors\s*$/m, '').split(/^## /m)[0]
  const behaviors = section.split('\n')
    .map(l => l.match(/^\s*[-*]\s+(.+)$/)?.[1]?.trim())
    .filter(Boolean)
    .map(b => ({ id: hash(b), text: b }))
  return { text, hash: hash(text), behaviors }
}
