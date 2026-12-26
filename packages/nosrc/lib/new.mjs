import { claude } from './claude.mjs'
import { parseSpec } from './spec.mjs'

const SYSTEM = `You turn a one-line app idea into app.md, the only source file of an app that an AI
will build and that browser checks will verify. Nobody will read the code; app.md is the product.
Reply with only the markdown, no preamble and no code fences, in exactly this shape:

# <App name>

<One short paragraph: what the app is, who it is for, the feel of it.>

## Pages

- <each page or main view, and what is on it>

## Data

- <each kind of thing the app keeps, with its fields in plain words>

## Behaviors

### Stage 1: <name>
- <behaviour>
...
### Stage 2: <name>
...

Scope: by default a web app that runs entirely in the browser, single user per browser, with
localStorage for persistence. No accounts, passwords, email, payments, external APIs or network.
If the idea is multi-user (chat, teams), the app ships with a few named sample people and a
visible "current user" switcher, and everything happens in one browser.
Only when the idea itself asks for data shared between browsers or tabs (two tabs see each other's
messages, a shared list), the app includes a tiny local server that ships with it: say so in the
description, keep it to one machine, and write a few behaviours with two browser tabs, named
"the first tab" and "the second tab", for example "After "Bob" sends "Hi" in the second tab, the
first tab shows "Hi" within a few seconds". Each tab picks its own current user.
In that case, a fresh visit means a fresh server with no data. If the idea asks for live updates
(a game, a shared board), say in the description that the server pushes changes to open tabs.

Behaviours, 30 to 50 in total, 4 to 6 stages:
- Stage 1 is the minimal working core: 6 to 10 behaviours that make the app usable on its own.
  Later stages each add one feature area and may rely on everything before them.
- Each behaviour is one sentence a person can verify by using the running app in a browser in
  under a minute, starting from a fresh visit with empty storage. So it states its own setup:
  "After adding an expense "Coffee" of 4.50 in "Food", the "Food" total shows "4.50"".
- Name every control and heading the person uses, in double quotes, by its visible text:
  the "Message" field, the "Send" button, the "Channels" heading. Use the same name for the
  same control everywhere. Quote the exact text the person should then see.
- What the app shows on a fresh visit (sample data, empty states) must be stated once, in
  Stage 1, so other behaviours can rely on it.
- No implementation details: no localStorage, HTML elements, CSS, ids, frameworks or file names.
  Role words a person would use (button, field, link, tab, checkbox, heading, list) are fine.
- Nothing that depends on the current date or time, randomness, timers, clipboard, files,
  or drag and drop; two tabs only as described above. Numbers and dates the person types are fine.
- Each behaviour checks one thing and does not depend on another behaviour having run.
- Include a couple of "after reloading the page" persistence behaviours and a few edge cases
  (empty input rejected, nothing found, deleting the last item).`

export async function expandIdea(idea) {
  let prompt = `App idea: ${idea}`
  const spent = { tokens: 0, cost: 0 }
  for (let attempt = 1; ; attempt++) {
    const r = await claude(prompt, { system: SYSTEM })
    spent.tokens += r.tokens
    spent.cost += r.cost
    const text = r.text.trim().replace(/^```\w*\n?/, '').replace(/\n?```$/, '').trim() + '\n'
    const spec = parseSpec(text)
    const problems = []
    if (spec.behaviors.length < 30 || spec.behaviors.length > 50) problems.push(`it has ${spec.behaviors.length} behaviours; it needs 30 to 50`)
    if (spec.stages.length < 2) problems.push('it needs at least two "### Stage" headings under "## Behaviors"')
    if (!problems.length || attempt === 2) return { text, spec, ...spent, problems }
    prompt = `App idea: ${idea}\n\nYour previous app.md was rejected because ${problems.join(' and ')}. Here it is; return a corrected one:\n\n${text}`
  }
}
