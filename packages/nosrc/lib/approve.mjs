import http from 'node:http'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { readApprovals } from './checks.mjs'

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// The steps of a check in the order it takes them, one line each, without the
// boilerplate: what a reviewer reads instead of the whole module.
export function summarize(source) {
  return source.split('\n')
    .map(l => l.trim())
    .filter(l => /^(await |const |for |expect\()/.test(l) && !/^const \w+ = async/.test(l))
    .map(l => l.replace(/^await /, '').replace(/;$/, ''))
}

export async function pendingChecks(paths) {
  if (!existsSync(paths.pending)) return []
  const ids = (await readdir(paths.pending)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
  const list = await Promise.all(ids.map(async id => ({
    ...JSON.parse(await readFile(join(paths.pending, `${id}.json`), 'utf8')),
    source: await readFile(join(paths.pending, `${id}.mjs`), 'utf8'),
  })))
  return list.sort((a, b) => a.stage - b.stage || a.text.localeCompare(b.text))
}

export function page(checks, verdicts) {
  const cards = checks.map(c => {
    const v = verdicts[c.id]?.hash === c.hash ? verdicts[c.id].verdict : ''
    return `<article data-id="${c.id}" data-hash="${c.hash}" class="${v}">
  <header><span class="stage">Stage ${c.stage}</span><span class="run ${c.pass ? 'pass' : 'fail'}">${c.pass ? 'passes on this build' : 'fails on this build'}</span></header>
  <h2>${esc(c.text)}</h2>
  <div class="body">
    <a href="${c.id}.png" target="_blank"><img src="${c.id}.png" alt="Page at the end of the check"></a>
    <div>
      <ol>${summarize(c.source).map(l => `<li><code>${esc(l)}</code></li>`).join('')}</ol>
      ${c.error ? `<pre class="err">${esc(c.error)}</pre>` : ''}
      <details><summary>Whole check</summary><pre>${esc(c.source)}</pre></details>
    </div>
  </div>
  <footer>
    <input placeholder="Why reject? (goes to the check compiler)" aria-label="Rejection note">
    <button class="approve">Approve</button><button class="reject">Reject</button>
    <span class="verdict">${v ? `${v}d` : ''}</span>
  </footer>
</article>`
  }).join('\n')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Approve checks</title>
<style>
:root{--bg:#f6f5f2;--card:#fff;--ink:#1d1d1b;--mute:#6b6a65;--line:#e3e1db;--ok:#1f7a4d;--bad:#b3261e}
@media (prefers-color-scheme:dark){:root{--bg:#141413;--card:#1e1e1c;--ink:#ecebe6;--mute:#9b9a94;--line:#33322f;--ok:#5cc28f;--bad:#f08a80}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 16px}
h1{font-size:22px;margin:0 0 4px}p.lead{color:var(--mute);margin:0 0 20px}
article{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin:0 0 16px}
article.approve{border-color:var(--ok)}article.reject{border-color:var(--bad);opacity:.75}
header{display:flex;gap:12px;font-size:13px;color:var(--mute)}.pass{color:var(--ok)}.fail{color:var(--bad)}
h2{font-size:17px;margin:6px 0 12px}
.body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media (max-width:760px){.body{grid-template-columns:1fr}}
img{width:100%;border:1px solid var(--line);border-radius:6px}
ol{margin:0;padding-left:20px}li{margin:2px 0}code,pre{font:12.5px/1.45 ui-monospace,monospace;overflow-wrap:anywhere}
pre{white-space:pre-wrap;background:var(--bg);padding:8px;border-radius:6px}.err{color:var(--bad)}
footer{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}
footer input{flex:1;min-width:200px;padding:7px 9px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
button{padding:7px 14px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}
button.approve{border-color:var(--ok);color:var(--ok)}button.reject{border-color:var(--bad);color:var(--bad)}
.verdict{font-size:13px;color:var(--mute)}
</style></head><body><main>
<h1>${checks.length} check${checks.length === 1 ? '' : 's'} to approve</h1>
<p class="lead">Each check becomes part of the app's contract once approved: every future build must pass it. Approve it if it tests what the sentence says; reject it, with a note, if it tests something else. Then run <code>nosrc build</code> again.</p>
${cards || '<p>Nothing is waiting for approval.</p>'}
</main><script>
for (const a of document.querySelectorAll('article')) {
  for (const verdict of ['approve', 'reject']) a.querySelector('button.' + verdict).onclick = async () => {
    const note = a.querySelector('input').value
    const r = await fetch('verdict', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: a.dataset.id, hash: a.dataset.hash, verdict, note }) })
    if (!r.ok) return alert('Could not save: ' + await r.text())
    a.className = verdict
    a.querySelector('.verdict').textContent = verdict + 'd'
  }
}
</script></body></html>`
}

// A tiny 127.0.0.1 server: the page, the pending screenshots, and POST /verdict,
// which records a verdict in .nosrc/checks/approvals.json.
export async function approveServer(paths) {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x')
      if (req.method === 'POST' && url.pathname === '/verdict') {
        let body = ''
        for await (const chunk of req) body += chunk
        const v = JSON.parse(body)
        if (!/^[0-9a-f]{8}$/.test(v.id) || !['approve', 'reject'].includes(v.verdict)) throw new Error('bad verdict')
        const verdicts = await readApprovals(paths)
        verdicts[v.id] = { hash: v.hash, verdict: v.verdict, note: String(v.note ?? '').slice(0, 1000), at: new Date().toISOString() }
        await writeFile(join(paths.checks, 'approvals.json'), `${JSON.stringify(verdicts, null, 2)}\n`)
        res.writeHead(200).end('ok')
        return
      }
      const shot = url.pathname.match(/^\/([0-9a-f]{8})\.png$/)
      if (shot) {
        res.writeHead(200, { 'content-type': 'image/png' }).end(await readFile(join(paths.pending, `${shot[1]}.png`)))
        return
      }
      if (url.pathname !== '/') { res.writeHead(404).end('not found'); return }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
        .end(page(await pendingChecks(paths), await readApprovals(paths)))
    } catch (e) {
      res.writeHead(400).end(e.message)
    }
  })
  await new Promise((resolve, reject) => { server.on('error', reject); server.listen(0, '127.0.0.1', resolve) })
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close() } }
}
