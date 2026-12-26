---
title: "Frozen earlier checks catch seeded regressions; approval gates freezing; an app can ship its own server, and every check gets a fresh one"
author: Aseem
date: 2026-12-26
branch: main
id: l-6379c41e
scope: repo
status: active
src: agent
touches:
  - packages/nosrc/bench/regress.mjs
  - packages/nosrc/lib/approve.mjs
  - packages/nosrc/lib/checks.mjs
  - packages/nosrc/lib/serve.mjs
  - packages/nosrc/lib/claude.mjs
  - packages/nosrc/bin/nosrc.mjs
  - packages/nosrc/scripts/pack-smoke.mjs
---

## Decided
- Regression detection is proven by seeding, not waited for: bench/regress.mjs rebuilds an example's last stage and, through the NOSRC_AFTER_GENERATE hook, adds a script that makes localStorage.setItem a no-op. Earlier stages' frozen "after reloading" checks caught 5 (chat), 1 (finance) and 4 (recipes) breaks, and one fix round removed the script each time. No natural regression happened in 12 builds, so this was the only way to exercise the path.
- New checks are not frozen until a person approves them: they wait in .nosrc/pending with a screenshot from running once against the build. `nosrc approve` serves a page on 127.0.0.1 and writes verdicts keyed by check id + source hash to .nosrc/checks/approvals.json. The build stops there unless --auto. A verdict only counts for the exact source it was given on, so a recompiled check needs a new verdict.
- A person's rejection note goes to both the compiler and the reviewer. Without it the reviewer rejected the very assertion the person asked for (approve-e2e lost its recompiled check).
- Apps may ship server.mjs (plain Node, PORT, DATA_DIR). Every check gets its own server process with empty data instead of a reset endpoint, so there is no contract for the builder to get wrong. Checks get newPage() for a second tab. tabchat: 38/40 built, 40/40 on rebuild, all 15 two-tab behaviours pass; without server.mjs, 4/40.
- A claude run that reports is_error (usage limit, network) now throws, and a build that stops writes report.json with its finished stages. Before this, a usage limit made fix rounds silent no-ops that took 6783s.

## Tried and ruled out
- Waiting for a regression to show up naturally: none happened in 12 builds.
- One shared server with a reset endpoint between checks: checks run in parallel, and the builder would have had to implement the reset correctly.

## Watch out
- Variance over 3 builds per app: pass counts 44/45, 42-43/43, 41-42/42; cost and time vary about 20%. Every miss in runs 2-3 is a behaviour left without a check after the reviewer rejected it twice (vague sentences), never a failing app. Those gaps should go back to a person.
- GitHub SSH from this machine hung while HTTPS worked; nosrc-agent's remote is HTTPS with gh as the credential helper.
- The tabchat rebuild's stages 1-3 time and cost were lost to a network drop (before the partial-report fix).
- npm: `make pack-smoke` packs, installs the tarball in a temp project and runs it via npx without model calls; publishing needs Aseem's npm login (RELEASING.md).

In the code: bench/regress.mjs + sabotage.mjs, bench/approve-e2e.mjs, bench/variance.mjs, lib/approve.mjs (approveServer, page), lib/checks.mjs (applyApprovals, stagePending, runCheck newPage), lib/serve.mjs (serve().fresh, startAppServer), lib/claude.mjs (is_error), scripts/pack-smoke.mjs, docs/record.mjs + cast-to-svg.mjs.
