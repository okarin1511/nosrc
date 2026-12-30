import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const hash = s => createHash('sha1').update(s).digest('hex').slice(0, 8)

// app.md is the only source file. Everything under "## Behaviors" is a
// bullet list of things a person would check by using the app; each one
// becomes a frozen, black-box check keyed by the hash of its text.
// "### " headings inside that section split it into stages that are built
// in order; a list with no headings is a single stage.
export function parseSpec(text) {
  const start = text.search(/^## Behaviors\s*$/m)
  const section = start < 0 ? '' : text.slice(start).replace(/^## Behaviors\s*$/m, '').split(/^## /m)[0]
  const stages = []
  let current = null
  for (const line of section.split('\n')) {
    const heading = line.match(/^###\s+(.+?)\s*$/)?.[1]
    if (heading) { current = { name: heading, behaviors: [] }; stages.push(current); continue }
    const b = line.match(/^\s*[-*]\s+(.+)$/)?.[1]?.trim()
    if (!b) continue
    if (!current) { current = { name: 'Behaviors', behaviors: [] }; stages.push(current) }
    current.behaviors.push({ id: hash(b), text: b, stage: stages.length })
  }
  const kept = stages.filter(s => s.behaviors.length)
  kept.forEach((s, i) => { s.n = i + 1; for (const b of s.behaviors) b.stage = i + 1 })
  return { text, hash: hash(text), stages: kept, behaviors: kept.flatMap(s => s.behaviors) }
}

// What a stage's build depends on: the text above "## Behaviors" and every behaviour up to
// and including that stage. A build skips a stage whose key has not changed since it passed.
export function stageKey(spec, n) {
  const preamble = spec.text.slice(0, Math.max(0, spec.text.search(/^## Behaviors\s*$/m)))
  return hash(preamble + spec.behaviors.filter(b => b.stage <= n).map(b => b.id).join())
}

export async function readSpec(path) {
  return parseSpec(await readFile(path, 'utf8'))
}
