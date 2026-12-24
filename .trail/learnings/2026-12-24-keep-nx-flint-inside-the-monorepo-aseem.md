---
title: "Keep nx-flint inside the monorepo until it goes public, and build Flint with fused multiply-add off"
author: Aseem
date: 2026-12-24
branch: main
id: l-c100c9ef
scope: repo
status: active
src: agent
touches:
  - packages/nx-flint/src/nx_flint/kernels.py
---

## Decided
- One private monorepo with packages/ (flint, nx-flint, nosrc) plus experiments/. nx-flint changes in lockstep with the Flint compiler, so one repo saves cross-repo version juggling. It moves to its own public repo when published, the way NetworkX backends (nx-parallel, nx-cugraph) are distributed.
- Flint is the installable package `flintlang`, not `flint`: python-flint already owns the `flint` import name. The CLI is still `flint`. Rename the project before any public launch.
- Libraries use `@flintlang.jit` (the hybrid machinery as a decorator) rather than `flint run`, so they stay plain importable Python.
- nx-flint kernels work on CSR int arrays, not adjacency lists: an isolated node's empty neighbour list has no type signature and would push the whole call back to Python.

## Watch out
- clang contracts `a += b*c` into a fused multiply-add on ARM, which rounds differently from Python. Builds use -ffp-contract=off; with it, NetworkX betweenness matches bit for bit (it was 1e-11 off before).
- The precompiled-header cache must be keyed on the runtime's path as well as its contents, because clang records the header path.
- The first `flint run` after any compiler change recompiles hybrid kernels (the cache key hashes compiler.py), so the first timing after an edit looks 3x worse. Time warm runs.

In the code: packages/flint/src/flintlang/{compiler.py CXXFLAGS and pch(), hybrid.py jit}, packages/nx-flint/src/nx_flint/kernels.py, Makefile (test, test-nx-upstream, bench-nx).
