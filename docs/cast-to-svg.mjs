#!/usr/bin/env node
// Turns an asciinema v2 cast into a looping animated SVG terminal, no
// dependencies: lines appear at their recorded times, long waits are shortened
// (the real elapsed time stays on screen in nosrc's own output).
//
//   node docs/cast-to-svg.mjs <in.cast> <out.svg> [max gap seconds, default 0.8]
import { readFile, writeFile } from 'node:fs/promises'

const [input, output, gapArg] = process.argv.slice(2)
const MAX_GAP = Number(gapArg ?? 0.8)
const ROWS = 30, COLS = 112, LINE = 18, CHAR = 7.8, PAD = 16, TOP = 36, HOLD = 5

const [header, ...events] = (await readFile(input, 'utf8')).trim().split('\n').map(l => JSON.parse(l))
// Rebuild whole lines with the time each was completed, compressing long gaps.
const lines = []
let current = '', t = 0, last = 0
for (const [time, , data] of events) {
  t += Math.min(time - last, MAX_GAP)
  last = time
  const parts = data.replace(/\r/g, '').split('\n')
  current += parts.shift()
  for (const p of parts) { lines.push({ text: current, at: t }); current = p }
}
if (current) lines.push({ text: current, at: t })
const total = t + HOLD

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const color = s => s.startsWith('$ ') ? 'cmd' : /^\s*✓/.test(s) ? 'ok' : /^\s*(✗|!)/.test(s) ? 'bad'
  : s.startsWith('==') ? 'stage' : /behaviours pass ·|^\d+ behaviours in/.test(s) ? 'done' : ''
const pct = s => `${(s / total * 100).toFixed(3)}%`

const rows = lines.map((l, i) => {
  const text = l.text.length > COLS ? `${l.text.slice(0, COLS - 1)}…` : l.text
  return `<text class="${color(l.text)}" x="${PAD}" y="${TOP + (i + 1) * LINE}" style="animation-name:a${i}">${esc(text) || ' '}</text>`
}).join('\n')
const appear = lines.map((l, i) => `@keyframes a${i}{0%,${pct(l.at)}{opacity:0}${pct(l.at + 0.001)},100%{opacity:1}}`).join('\n')
// Scroll the block up one line each time a line lands below the window.
const scroll = ['0%{transform:translateY(0)}']
lines.forEach((l, i) => { if (i >= ROWS) scroll.push(`${pct(l.at)}{transform:translateY(${-(i - ROWS + 1) * LINE}px)}`) })
scroll.push(`100%{transform:translateY(${-Math.max(0, lines.length - ROWS) * LINE}px)}`)

const width = PAD * 2 + COLS * CHAR, height = TOP + ROWS * LINE + PAD
await writeFile(output, `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(header.title ?? 'terminal session')}">
<style>
text{font:13px ui-monospace,SFMono-Regular,Menlo,monospace;fill:#d7d5cf;white-space:pre;opacity:0;animation-duration:${total.toFixed(2)}s;animation-iteration-count:infinite;animation-timing-function:step-end}
.cmd{fill:#f2c36b}.ok{fill:#6cc28f}.bad{fill:#ef8a7f}.stage{fill:#8fb7f0;font-weight:600}.done{fill:#ffffff;font-weight:600}
#scroll{animation:scroll ${total.toFixed(2)}s step-end infinite}
${appear}
@keyframes scroll{${scroll.join('')}}
</style>
<rect width="100%" height="100%" rx="10" fill="#1b1b19"/>
<circle cx="20" cy="18" r="6" fill="#ef6a5e"/><circle cx="40" cy="18" r="6" fill="#f5bf4f"/><circle cx="60" cy="18" r="6" fill="#62c655"/>
<text x="${width / 2}" y="22" text-anchor="middle" style="opacity:1;animation:none;fill:#8a8983">${esc(header.title ?? '')}</text>
<svg x="0" y="${TOP}" width="${width}" height="${height - TOP - 6}" viewBox="0 ${TOP} ${width} ${height - TOP - 6}"><g id="scroll">
${rows}
</g></svg>
</svg>
`)
process.stdout.write(`${lines.length} lines, ${total.toFixed(1)}s loop -> ${output}\n`)
