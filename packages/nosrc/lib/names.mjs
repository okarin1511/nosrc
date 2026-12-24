// The names a frozen check finds things by (a role plus accessible name, a
// label, a placeholder). Any that app.md never mentions are a hidden part of
// the contract: the check compiler copied them from the build it probed, so
// another build made from app.md alone has no way to know them. A name counts
// as stated only when app.md has it in double quotes, the way it names controls.
const STR = String.raw`(?<q>['"\`])((?:\\.|(?!\k<q>).)*)\k<q>`
const PATTERNS = [
  [new RegExp(String.raw`getByRole\(\s*['"](\w+)['"]\s*,\s*\{[^}]*?name:\s*${STR}`, 'g'), m => ({ role: m[1], name: m[3] })],
  [new RegExp(String.raw`getByLabel\(\s*${STR}`, 'g'), m => ({ role: 'label', name: m[2] })],
  [new RegExp(String.raw`getByPlaceholder\(\s*${STR}`, 'g'), m => ({ role: 'placeholder', name: m[2] })],
]

export function namesIn(source) {
  const found = []
  for (const [re, pick] of PATTERNS) for (const m of source.matchAll(re)) found.push(pick(m))
  return found
}

const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim()

// Containers (a list, a region, a dialog) are structure a spec rarely spells
// out: "the Channels heading" does not say there is a list named "Channels".
// For those the role word must sit next to the quoted name: "the "Channels" list".
const CONTAINERS = new Set(['list', 'listitem', 'region', 'group', 'navigation', 'complementary', 'main', 'log',
  'table', 'grid', 'row', 'rowgroup', 'article', 'dialog', 'form', 'tabpanel', 'section'])
const WORD = { list: 'list', region: 'panel|section|region|area', dialog: 'dialog|form|popup|modal', navigation: 'nav|navigation|sidebar', table: 'table', form: 'form', tabpanel: 'tab|view|page' }

function stated(text, { role, name }) {
  const q = `"${norm(name)}"`
  if (!text.includes(q)) return false
  if (!CONTAINERS.has(role)) return true
  const words = WORD[role] ?? role
  const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`${esc}\\s+(?:${words})\\b|\\b(?:${words})\\s+(?:called\\s+|named\\s+)?${esc}`).test(text)
}

// Judged against app.md without its own names section, so rewriting that
// section always lists every hidden name, old and new.
export function hiddenNames(specText, checks) {
  const text = norm(withNames(specText, []))
  const hidden = new Map()
  for (const c of checks) {
    for (const n of namesIn(c.source)) {
      if (!n.name || stated(text, n)) continue
      const key = `${n.role} "${n.name}"`
      if (!hidden.has(key)) hidden.set(key, { ...n, checks: [] })
      hidden.get(key).checks.push(c.id)
    }
  }
  return [...hidden.values()]
}

// The section `nosrc names --write` keeps at the end of app.md, so the names
// the checks rely on become part of the source.
export const NAMES_HEADING = '## Names the checks rely on'

export function withNames(specText, hidden) {
  const start = specText.indexOf(`\n${NAMES_HEADING}`)
  const base = (start < 0 ? specText : specText.slice(0, start)).trimEnd()
  if (!hidden.length) return `${base}\n`
  const lines = hidden.map(h => h.role === 'label' ? `- a field labelled "${h.name}"`
    : h.role === 'placeholder' ? `- a field with the placeholder "${h.name}"`
      : `- a ${h.role} named "${h.name}"`)
  return `${base}\n\n${NAMES_HEADING}\n\nAccessible names the frozen checks use that the text above does not state. Kept by \`nosrc names --write\`.\n\n${lines.join('\n')}\n`
}
