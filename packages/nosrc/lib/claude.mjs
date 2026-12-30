import { spawn } from 'node:child_process'

const MODEL = process.env.NOSRC_MODEL ?? 'sonnet'

// A spend cap across every run in this process (`nosrc build --budget`). No run starts once
// less than MIN_RUN is left, and each run's own --max-budget-usd is lowered to what is left.
// A run cut short by that cap throws BudgetSpent instead of returning half its work: a
// half-written check or a review that stopped mid-answer must never count as done.
const MIN_RUN = 0.05
const guard = { limit: Infinity, spent: 0 }

export class BudgetSpent extends Error {}

export function setBudget(usd) {
  guard.limit = usd
  guard.spent = 0
}

// Dollars spent by every run in this process, including runs that failed or were cut short.
export const spentSoFar = () => guard.spent

const spentError = () => new BudgetSpent(`the $${guard.limit.toFixed(2)} budget is spent ($${guard.spent.toFixed(2)})`)

// One headless Claude Code run. Project settings only, so the user's global
// hooks and instructions do not leak into the compiler. With `allow`, only the
// listed tool patterns run and everything else is denied (used to keep the
// check compiler black-box). `budget` caps the run's spend in dollars.
export function claude(prompt, { cwd, tools = '', system, allow, budget, dirs = [] } = {}) {
  const left = Math.floor((guard.limit - guard.spent) * 100) / 100
  if (left < MIN_RUN) return Promise.reject(spentError())
  const capped = left < (budget ?? Infinity)
  const args = ['-p', '--output-format', 'json', '--model', MODEL, '--setting-sources', 'project', '--tools', tools]
  if (allow) args.push('--permission-mode', 'dontAsk', '--allowedTools', ...allow)
  else args.push('--permission-mode', 'bypassPermissions')
  if (system) args.push('--system-prompt', system)
  if (capped) args.push('--max-budget-usd', left.toFixed(2))
  else if (budget) args.push('--max-budget-usd', String(budget))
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
      guard.spent += r.total_cost_usd ?? 0
      const stopped = r.subtype && r.subtype !== 'success' ? r.subtype : undefined
      if (capped && /max_budget/.test(stopped ?? '')) return reject(spentError())
      // A failed run (usage limit, API error) must not look like an empty answer: the fix loop
      // would spend its rounds on nothing. A run stopped by its budget or turn cap still did
      // work and cost money: report it, don't throw.
      if (r.is_error && !/max_budget|max_turns/.test(r.subtype ?? '')) {
        return reject(new Error(`claude failed (${r.subtype ?? 'error'}): ${String(r.result ?? err).slice(0, 300)}`))
      }
      resolve({
        text: r.result ?? '', tokens: r.usage?.output_tokens ?? 0, ms: r.duration_ms ?? 0, cost: r.total_cost_usd ?? 0,
        stopped,
      })
    })
    p.stdin.end(prompt)
  })
}
