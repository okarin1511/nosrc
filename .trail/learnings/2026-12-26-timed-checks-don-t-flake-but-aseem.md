---
title: "Timed checks don't flake but can pass by luck, so they run three times; quoted text in app.md is the author's and the app moves to it"
author: Aseem
date: 2026-12-26
branch: main
id: l-8d1847fd
scope: repo
status: active
src: agent
touches:
  - packages/nosrc/lib/checks.mjs
  - packages/nosrc/lib/build.mjs
  - packages/nosrc/lib/review.mjs
  - packages/nosrc/bin/nosrc.mjs
  - packages/nosrc/bench/flaky.mjs
  - ".github/workflows/ci.yml"
---

## Decided
- A behaviour with a millisecond bound runs its check 3 times and must pass all. The 300 ms checks never flaked: 620/620 idle and 620/620 with all 12 cores busy. But against a build that polls every 700 ms, one of them passed 3/20 by luck. With 3 runs it passes 0/20 there and still 620/620 on the push build. The sentence's bound stays as written. The check already measures from the click, not from page load.
- Quoted text in app.md is the author's decision. The builder changes the app to show it, and the reviewer never calls a check that asserts it over-specified. In the Pancakes case, the app swapped its sample ingredients to the quoted ones in one fix round. The new check failed on the old build and passed on the new one.
- `nosrc check` is the CI command: no model calls, exits 1 on any failure or missing check, and adds GitHub annotations. This repo's CI runs it on the board example against a committed fixture build (`make check-board`).

## Tried and ruled out
- Loosening timed checks to tolerate load: they didn't need it, and the stated bound is the author's.

## Watch out
- CI was red from fd30478 until 259ead2: the server test launches Chromium and CI never installed it. CI now runs `npx playwright install --with-deps chromium`.
- The build is gitignored, so a project's CI needs the build committed or `--app` pointed at what it deploys.

In the code: lib/checks.mjs (TIMED, TIMED_RUNS in runChecks), lib/build.mjs and lib/review.mjs (quoted-text rules), bin/nosrc.mjs (check mode), bench/flaky.mjs, bench/author-text.mjs, test/fixtures/board-build, Makefile check-board.
