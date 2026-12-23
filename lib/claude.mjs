import { spawn } from 'node:child_process'

const MODEL = process.env.NOSRC_MODEL ?? 'sonnet'

// One headless Claude Code run. Project settings only, so the user's global
// hooks and instructions do not leak into the compiler.
export function claude(prompt, { cwd, tools = '', system } = {}) {
  const args = ['-p', '--output-format', 'json', '--model', MODEL,
    '--permission-mode', 'bypassPermissions', '--setting-sources', 'project', '--tools', tools]
  if (system) args.push('--system-prompt', system)
  return new Promise((resolve, reject) => {
    const p = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    p.stdout.on('data', d => { out += d })
    p.stderr.on('data', d => { err += d })
    p.on('error', reject)
    p.on('close', code => {
      if (code !== 0) return reject(new Error(`claude exited ${code}: ${(err || out).slice(-400)}`))
      try {
        const r = JSON.parse(out)
        resolve({ text: r.result ?? '', tokens: r.usage?.output_tokens ?? 0, ms: r.duration_ms ?? 0, cost: r.total_cost_usd ?? 0 })
      } catch {
        reject(new Error(`unreadable claude output: ${out.slice(0, 300)}`))
      }
    })
    p.stdin.end(prompt)
  })
}
