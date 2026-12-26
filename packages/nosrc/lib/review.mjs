import { claude } from './claude.mjs'

const SYSTEM = `You review browser checks before they are frozen as an app's contract.
Each check was written from one behaviour sentence. A wrong check is worse than none: the app
gets rebuilt until it passes, so a check that asserts the wrong thing forces a wrong app.

For each check, decide only this: would an app that does exactly what the sentence says pass it,
and would an app that gets the sentence wrong fail it? Flag a check when its own data or
assertions contradict the sentence (expecting a row to match a search it cannot match, a total
that the arithmetic does not give, an order the sentence reverses), or when it asserts something
the sentence and spec do not say and a correct app could reasonably differ on.
Text quoted in the sentence is decided by the app's author, even when the rest of the spec never
mentions it: a check asserting quoted text is correct, not over-specified.
Do not flag locator style, element roles or names, or extra setup steps.

Reply with only JSON: [{"id": "<id>", "why": "<one sentence>"}], or [] when every check is right.`

// A second, independent reading of freshly compiled checks against their
// sentences, without the app: the compiler saw the running app and can drift
// toward it; the reviewer only sees the sentence and the check.
// `notes` maps a check id to a person's rejection note on its previous version:
// what a person asked for is not over-specification.
export async function reviewChecks(specText, checks, notes = new Map()) {
  if (!checks.length) return { flagged: [], tokens: 0, cost: 0 }
  const r = await claude(`App spec:\n${specText}\n\nChecks to review:\n${
    checks.map(c => `--- id ${c.id}\nsentence: ${c.text}\n${notes.has(c.id) ? `a person rejected the previous check and asked: ${notes.get(c.id)}\n` : ''}${c.source}`).join('\n')}`, { system: SYSTEM })
  const ids = new Set(checks.map(c => c.id))
  try {
    const json = r.text.slice(r.text.indexOf('['), r.text.lastIndexOf(']') + 1)
    return { flagged: JSON.parse(json).filter(f => ids.has(f.id)), tokens: r.tokens, cost: r.cost }
  } catch {
    return { flagged: [], unreadable: r.text.slice(0, 300), tokens: r.tokens, cost: r.cost }
  }
}
