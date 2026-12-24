---
title: "Launch Flint publicly as flintlang with nx-flint as the headline, and use latch to find Flint's gaps"
author: Aseem
date: 2026-12-24
branch: fix/nx-flint-closeness-node-not-found
cost: { minutes: 21, tokens: 199574 }
id: l-866abe0e
scope: repo
status: active
src: agent
touches:
  - packages/nx-flint/src/nx_flint/interface.py
  - packages/nx-flint/tests/test_matches_networkx.py
---

## Decided
- Goal: make Python, the language AI agents write best, run at native speed with zero code changes. Flint is the engine, nx-flint (NetworkX backend, 27-52x faster, bit-identical) is the launch headline, latch is a dogfood app written in Flint, nosrc is parked.
- Public repo okarin1511/flintlang: brand stays Flint, package flintlang (python-flint owns the `flint` import name), Apache-2.0, fresh history holding only Flint and nx-flint. This monorepo stays private.
- Linux support is left to contributors; CI is macOS only.
- The message to NetworkX maintainers is drafted for Aseem to send himself, never posted by an agent.
- Aseem's own repos get no AI attribution lines in commits, PRs or issues.

## Watch out
- Until latch ships, this monorepo's Flint copy is what latch runs against; after that the public repo becomes the source of truth and the copy here should go, so the two don't drift.
- Every plain-word alternative name (kiln, ember, smelt, quench, ...) was already taken on PyPI.

In the code: packages/flint, packages/nx-flint (copied to ~/Documents/Hackerman/flintlang); launch drafts in ~/Documents/Hackerman/flintlang-launch/.
