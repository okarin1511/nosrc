---
title: "Unchecked behaviours go back to the author, and push only gets built when a sentence states a latency"
author: Aseem
date: 2026-12-26
branch: main
id: l-10aa6f02
scope: repo
status: active
src: agent
touches:
  - packages/nosrc/lib/approve.mjs
  - packages/nosrc/lib/checks.mjs
  - packages/nosrc/bin/nosrc.mjs
  - packages/nosrc/bench/gaps.mjs
  - packages/nosrc/lib/build.mjs
---

## Decided
- A behaviour whose check the reviewer rejected twice is not a build failure to retry. It goes to the person: the approve page lists it with the reviewer's reason (.nosrc/unchecked.json), and the person rewords the sentence (POST /reword rewrites that bullet in app.md, which gives it a new id and a new check) or pastes a check (POST /check: linted, then frozen as approved by its author). A scripted author rewording one sentence per app took chat, finance and recipes to 45/45, 43/43 and 42/42 for about $0.30 each.
- A built stage whose sentences changed runs its checks first and only goes to a fix round on failure. Without this, rewording one stage-1 sentence changed every later stage's key and regenerated all of them.
- Live updates are specified by an observable latency, never by mechanism. The tic-tac-toe spec said "the server pushes each move", but both builds polled (1000ms, then 700ms) and every check passed. Rewording two behaviours to "within 300 milliseconds" failed them against polling; one fix round added server-sent events and the build passed 31/31.

## Tried and ruled out
- Letting nosrc retry vague sentences on its own: the reviewer keeps rejecting checks for sentences that leave the visible text open ("its ingredients"); only the author can decide what it should be.

## Watch out
- The scripted author invents specifics (sample ingredients) when the spec has none. The fix loop then changes the app to match, which is right, but a real person should make that decision.
- Network drops stopped two runs mid-build. Builds resume with `nosrc build`, and a stopped build now writes report.json with its finished stages.

In the code: lib/approve.mjs (uncheckedBehaviours, reword, handCheck, /state.json), lib/checks.mjs (recordUnchecked), bin/nosrc.mjs (run-first rule for changed stages), bench/gaps.mjs, bench/results/tictactoe-live.json.
