---
title: "Broad prompts work when app.md also states the names its frozen checks use; staged builds reached 44/45, 43/43, 42/42 and rebuilt from app.md alone"
author: Aseem
date: 2026-12-24
branch: main
id: l-179c3bd4
scope: repo
status: active
src: agent
touches:
  - packages/nosrc/lib/new.mjs
  - packages/nosrc/lib/checks.mjs
  - packages/nosrc/lib/review.mjs
  - packages/nosrc/lib/names.mjs
  - packages/nosrc/bin/nosrc.mjs
  - packages/nosrc/bench/baseline.mjs
  - packages/nosrc/bench/RESULTS.md
---

## Decided
- `nosrc new "<idea>"` expands one line into app.md with Pages, Data and 30-50 behaviours under `### Stage N` headings, one call, about $0.03. The prompt makes every behaviour self-contained from empty storage and quotes every control name, because the check compiler can only find what the sentence names.
- `nosrc build` goes stage by stage: build or extend, compile that stage's checks, run all checks up to that stage, up to 3 fix rounds that edit in place with the failing checks, errors and screenshot paths. A stage whose behaviours and preamble are unchanged and passed is not regenerated.
- Checks are compiled by an agent restricted with `--permission-mode dontAsk --allowedTools "Bash(node probe.mjs:*)" Write Edit`: it can drive the app in a browser and read the accessibility tree, never the source. A lint rejects imports, evaluate, storage, CSS/XPath and test ids. This is what made broad specs work: checks compiled from only the start page's tree would have guessed every name past the first screen.
- Before freezing, an app-blind reviewer (sentence + check, no app) must pass each check. It caught the one wrong check in 130 ("DECAF" expected to match a "cof" search).
- Names the checks rely on that app.md does not quote (a list named "Messages", a region "Monday") are written back into app.md under "## Names the checks rely on", and checks locate by exact name. Otherwise app.md is not the whole contract.
- Results (Sonnet, one run each, bench/RESULTS.md): chat 44/45 build ($2.19), 45/45 rebuild ($1.41); finance 43/43 / 43/43 ($2.75 / $1.70); recipes 42/42 / 42/42 ($2.06 / $1.03). About half of build cost is compiling checks.

## Tried and ruled out
- Comparing against a plain `claude -p` from the idea: 0/45, 0/43, 0/42, though it built a working chat app. The checks lock names, so an app not built from app.md cannot be scored on them. Use the app.md baseline instead.
- The app.md-only baseline without names: 4/45, 13/43, 8/42. With names in app.md and exact-name checks: 44/45, 30/43, 24/42. For chat, nearly all of nosrc's gain over one call came from the spec plus names; the staged loop still adds 13 behaviours on finance and 18 on recipes.
- Substring name matching (Playwright's default): "Category" also matched "Filter by category" in another build, failing 23 checks. Exact names are required, except for controls whose name holds a count ("👍 1"), where exact broke the reaction checks.

## Watch out
- A wrong frozen check gets the app bent to fit it: the fix loop spent 3 rounds on the DECAF check in both build and rebuild, then the app passed it in a later stage. Run `nosrc review` on old checks; humans still never approve checks.
- No earlier-stage regression happened in any run, so regression detection is wired up but untested.
- Rebuild wall times (576-1358s) were measured with other builds running at the same time; costs are fine.
- Baseline apps under bench/out were reused, so chat and finance "baseline: app.md" were scored before checks became exact.
- Every number is one run.

In the code: lib/new.mjs (SYSTEM), lib/checks.mjs (compileChecks, lintCheck, SYSTEM, runChecks PARALLEL), lib/probe.mjs, lib/review.mjs, lib/names.mjs (hiddenNames, CONTAINERS), bin/nosrc.mjs (stage loop, FIX_ROUNDS), bench/baseline.mjs (--spec, --as, --rescore), bench/report.mjs.
