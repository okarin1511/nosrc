// Summarises one or more results-*.json files per language.
// Usage: node report.mjs results-a.json [results-b.json ...]
import { readFile } from 'node:fs/promises'

const rows = (await Promise.all(process.argv.slice(2).map(async f => JSON.parse(await readFile(f, 'utf8'))))).flat()
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN }
const fmt = (n, d = 0) => Number.isFinite(n) ? n.toFixed(d) : '-'

// Runtime is compared per task against the fastest passing run of that task,
// so tasks with long runtimes do not dominate.
const best = {}
for (const r of rows) if (r.status === 'pass') best[r.task] = Math.min(best[r.task] ?? Infinity, r.runMs)

const out = ['lang      pass    med tokens  med gen s  med build s  runtime vs best (geo-mean, passing)']
for (const lang of [...new Set(rows.map(r => r.lang))]) {
  const rs = rows.filter(r => r.lang === lang)
  const pass = rs.filter(r => r.status === 'pass')
  const ratios = pass.map(r => r.runMs / best[r.task])
  const geo = ratios.length ? Math.exp(ratios.reduce((s, x) => s + Math.log(x), 0) / ratios.length) : NaN
  out.push(`${lang.padEnd(9)} ${`${pass.length}/${rs.length}`.padEnd(7)} ${fmt(median(rs.map(r => r.tokens).filter(Boolean))).padStart(10)}  ${fmt(median(rs.map(r => r.genMs / 1000).filter(Boolean)), 1).padStart(9)}  ${fmt(median(rs.map(r => r.buildMs / 1000).filter(x => x > 0)), 2).padStart(11)}  ${fmt(geo, 2)}x`)
}
out.push('\nfailures:')
for (const r of rows.filter(r => r.status !== 'pass')) out.push(`  ${r.task}/${r.lang}#${r.sample} ${r.status}: ${(r.detail ?? '').split('\n')[0].slice(0, 120)}`)
process.stdout.write(`${out.join('\n')}\n`)
