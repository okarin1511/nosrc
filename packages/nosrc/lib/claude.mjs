import { spawn } from 'node:child_process'

const MODEL = process.env.NOSRC_MODEL ?? 'sonnet'

// One headless Claude Code run. Project settings only, so the user's global
// hooks and instructions do not leak into the compiler. With `allow`, only the
// listed tool patterns run and everything else is denied (used to keep the
// check compiler black-box). `budget` caps the run's spend in dollars.
export function claude(prompt, { cwd, tools = '', system, allow, budget, dirs = [] } = {}) {
  const args = ['-p', '--output-format', 'json', '--model', MODEL, '--setting-sources', 'project', '--tools', tools]
  if (allow) args.push('--permission-mode', 'dontAsk', '--allowedTools', ...allow)
  else args.push('--permission-mode', 'bypassPermissions')
  if (system) args.push('--system-prompt', system)
  if (budget) args.push('--max-budget-usd', String(budget))
  for (const d of dirs) args.push('--add-dir', d)
  return new Promise((resolve, reject) => {
    const p = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    p.stdout.on('data', d => { out += d })
    p.stderr.on('data', d => { err += d })
    p.on('error', reject)
    p.on('close', code => {
      let r
      try { r = JSON.parse(out) } catch {
        return reject(new Error(`claude exited ${code}: ${(err || out).slice(-400)}`))
      }
      // A failed run (usage limit, API error) must not look like an empty answer: the fix loop
      // would spend its rounds on nothing. A run stopped by its budget or turn cap still did
      // work and cost money: report it, don't throw.
      if (r.is_error && !/max_budget|max_turns/.test(r.subtype ?? '')) {
        return reject(new Error(`claude failed (${r.subtype ?? 'error'}): ${String(r.result ?? err).slice(0, 300)}`))
      }
      resolve({
        text: r.result ?? '', tokens: r.usage?.output_tokens ?? 0, ms: r.duration_ms ?? 0, cost: r.total_cost_usd ?? 0,
        stopped: r.subtype && r.subtype !== 'success' ? r.subtype : undefined,
      })
    })
    p.stdin.end(prompt)
  })
}
