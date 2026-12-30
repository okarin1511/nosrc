import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { stageKey } from './spec.mjs'

const readJson = async file => existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : undefined

// Where every behaviour in app.md stands, read from .nosrc alone: no model calls, no browser.
// A behaviour is
//   passing / failing  frozen check, and how it did in the last build or check
//   frozen             frozen check that the last run did not cover
//   pending            its check waits for `nosrc approve`
//   unchecked          its check was rejected twice (why says by whom)
//   new                no check yet: the next build compiles one
// `removed` lists frozen checks whose sentence is no longer in app.md (deleted or reworded);
// the next build deletes them.
export async function appStatus(spec, paths) {
  const state = await readJson(paths.state) ?? {}
  const report = await readJson(paths.report) ?? {}
  const unchecked = await readJson(join(paths.checks, '..', 'unchecked.json')) ?? {}
  const passing = new Set(report.passing ?? [])
  const failing = new Set((report.failing ?? []).map(f => f.id))
  const has = (dir, b) => existsSync(join(dir, `${b.id}.mjs`))

  const stages = spec.stages.map(s => {
    const known = state.stages?.[s.n]
    const built = !known ? 'not built'
      : known.key !== stageKey(spec, s.n) ? 'changed since the last build'
        : known.awaiting ? 'waiting for approval'
          : known.passed ? 'passed' : known.generated ? 'stopped part-way (the next build resumes at its checks)' : 'failed'
    return {
      n: s.n, name: s.name, built,
      behaviors: s.behaviors.map(b => {
        const out = { id: b.id, text: b.text }
        if (has(paths.pending, b)) out.status = 'pending'
        else if (has(paths.checks, b)) out.status = failing.has(b.id) ? 'failing' : passing.has(b.id) ? 'passing' : 'frozen'
        else if (unchecked[b.id]) Object.assign(out, { status: 'unchecked', why: unchecked[b.id].why })
        else out.status = 'new'
        return out
      }),
    }
  })

  const live = new Set(spec.behaviors.map(b => `${b.id}.mjs`))
  const stale = existsSync(paths.checks) ? (await readdir(paths.checks)).filter(f => f.endsWith('.mjs') && !live.has(f)).sort() : []
  const removed = await Promise.all(stale.map(async f => ({
    id: f.slice(0, -4),
    text: (await readFile(join(paths.checks, f), 'utf8')).match(/^\/\/ (.*)/)?.[1] ?? '(no sentence recorded)',
  })))

  const count = {}
  for (const b of stages.flatMap(s => s.behaviors)) count[b.status] = (count[b.status] ?? 0) + 1
  return { stages, removed, count, spent: state.spent ?? 0, lastRun: report.cmd ? { cmd: report.cmd, cost: report.cost, error: report.error } : undefined }
}

const MARK = { passing: '✓', failing: '✗', frozen: '·', pending: '…', unchecked: '?', new: '+' }
const NOTE = {
  failing: 'failed in the last run',
  pending: 'waiting for approval',
  new: 'new: the next build compiles a check',
}
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function formatStatus(spec, st) {
  const out = []
  const title = spec.text.match(/^#\s+(.+?)\s*$/m)?.[1] ?? 'app'
  out.push(`${title}: ${plural(spec.behaviors.length, 'behaviour')} in ${plural(spec.stages.length, 'stage')} · $${st.spent.toFixed(2)} spent on builds so far`)
  for (const s of st.stages) {
    out.push('', `${s.name} (${s.built})`)
    for (const b of s.behaviors) {
      const note = b.status === 'unchecked' ? `no check: ${b.why}` : NOTE[b.status]
      out.push(`  ${MARK[b.status]} ${b.text}${note ? `  (${note})` : ''}`)
    }
  }
  if (st.removed.length) {
    out.push('', `no longer in app.md, so the next build deletes ${st.removed.length === 1 ? 'its check' : 'their checks'}:`)
    for (const r of st.removed) out.push(`  - ${r.text}`)
  }
  const c = st.count
  const frozen = (c.passing ?? 0) + (c.failing ?? 0) + (c.frozen ?? 0)
  const runs = [c.passing && `${c.passing} passing`, c.failing && `${c.failing} failing`, c.frozen && `${c.frozen} not in the last run`].filter(Boolean)
  const parts = [`${frozen} frozen${runs.length ? ` (${runs.join(', ')})` : ''}`]
  if (c.pending) parts.push(`${c.pending} waiting for approval`)
  if (c.unchecked) parts.push(`${c.unchecked} with no check`)
  if (c.new) parts.push(`${c.new} new`)
  if (st.removed.length) parts.push(`${st.removed.length} removed`)
  out.push('', `${parts.join(' · ')} · no model calls`)
  return out.join('\n')
}

// One line for the start of a build that follows an earlier one, so the person sees what
// is about to cost money before any model call: behaviours that still need a check, checks
// about to be deleted because their sentence left app.md, and stages that changed.
export function changeSummary(st) {
  if (st.stages.every(s => s.built === 'not built')) return ''
  const fresh = st.count.new ?? 0
  const changed = st.stages.filter(s => s.built === 'changed since the last build').map(s => s.n)
  if (!fresh && !st.removed.length && !changed.length) return ''
  const parts = []
  if (fresh) parts.push(`${plural(fresh, 'behaviour')} ${fresh === 1 ? 'needs a check' : 'need checks'}`)
  if (st.removed.length) parts.push(`${plural(st.removed.length, 'check')} ${st.removed.length === 1 ? 'is' : 'are'} deleted (no longer in app.md)`)
  if (changed.length) parts.push(`${changed.length === 1 ? 'stage' : 'stages'} ${changed.join(', ')} changed and run${changed.length === 1 ? 's' : ''} again`)
  return `since the last build: ${parts.join('; ')}`
}
