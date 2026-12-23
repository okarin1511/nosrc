---
title: "Lock behaviour, not code: the spec is the source, frozen black-box browser checks are the contract, and generated code is disposable"
author: Aseem
date: 2026-12-23
branch: main
cost: { minutes: 2, tokens: 2443 }
id: l-7dd019da
scope: repo
status: active
src: agent
touches:
  - README.md
  - bin/nosrc.mjs
  - examples/board/.nosrc/checks/405c6b6a.mjs
  - examples/board/.nosrc/checks/6e021ab5.mjs
  - examples/board/.nosrc/checks/95a32f42.mjs
  - examples/board/.nosrc/checks/99915536.mjs
  - examples/board/.nosrc/checks/ac993dfa.mjs
  - examples/board/.nosrc/checks/ecf2e867.mjs
  - examples/board/.nosrc/checks/f78b477e.mjs
  - examples/board/.nosrc/state.json
---

## Decided
nosrc treats app.md as the only source. Each behaviour sentence is compiled into a Playwright check from the sentence plus the running app's accessibility tree, never from the source, and frozen once written. The builder gets the frozen checks and must satisfy them; it never edits them. Rebuilding from scratch with the code deleted is the test that the spec is complete. First run: board example 7/7 on round 1 (19s, $0.19); empty app 0/7; full rebuild from spec alone 7/7 (16s, $0.11). One run each.

## Tried and ruled out
A new language made for AI. Speed comes from the compiler, not the syntax, and a new syntax has no training data. typed-ui showed output compression is about 2x against good abstractions. "Spec as source" on its own is crowded and unproven: Tessl moved away from it toward a skills registry (Jan 2026); CodeSpeak (Breslav), Codeplain, Kiro and Spec Kit stop at spec-first. The open gap is trust when regenerating, which is why checks are frozen and black-box.

## Watch out
- Frozen checks lock visible names (labels, headings, roles). That keeps rebuilds stable, but a wrong check, once frozen, is wrong forever. A human approval step for checks (screenshots per behaviour) is still missing.
- Ambiguous behaviours get decided by the check compiler: "titled To do" plus "shows a count" became headings like "To do (0)".
- Each spawned `claude -p` uses --setting-sources project so the user's global hooks and CLAUDE.md rules stay out of the compiler.

In the code: lib/checks.mjs (compileChecks, runChecks, SYSTEM), lib/build.mjs (generate), bin/nosrc.mjs (MAX_ROUNDS, rebuild), examples/board/app.md.
