---
title: "Flint (Python syntax compiled to C++) beat every language on tokens and passed 11 of 12, but runs at Go speed, not C speed, so far"
author: Aseem
date: 2026-12-23
branch: main
id: l-c3151247
scope: repo
status: active
src: agent
touches:
  - experiments/langbench/tasks.mjs
---

## Decided
Flint v0 parses with Python's own `ast`, infers one static type per variable by unification over 12 passes, emits C++ against flint/runtime/flint.h and builds with a cached precompiled header. With the one-page FLINT.md in the prompt, Sonnet wrote the 6 benchmark tasks at a median of 367 output tokens (Python 438, C 732), 3.1s to generate, 11/12 correct (the miss is the ambiguous wordfreq wording), 0.27s compile. Runtime is 1.86x the fastest per task (Go 1.85x, C 1.14x). That passes the token and correctness marks and misses the 1.3x runtime mark.

## Tried and ruled out
Emitting Python's // and % as general helpers in hot loops: collatz ran 53ms against C's 24ms. For a positive constant divisor, a power of two becomes a shift or mask (exactly Python's floor semantics), and other constants get a branchless fix-up; collatz dropped to 29ms. Keyless sorts use std::sort, because equal elements are equal values.

## Watch out
- macOS scans a newly built binary on its first run (about 280ms). Time a binary after one warm-up run, or every program looks like 300ms.
- Bounds checks stay on (one predictable branch per access); tight store loops such as sieves pay about 1.5x for them. Next levers: per-line split() allocations (logs 194ms against Rust's 98ms) and range analysis to drop checks.
- Unmodified Python from the benchmark compiles 14/24. The rest use re, bound-method aliases (`push = q.append`) or bytearray methods.
- Memory is never freed (bump allocator). That is fine for batch programs, not for servers.

In the code: flint/flintc.py (Compiler.infer, g_binop const-divisor path), flint/runtime/flint.h (bump, List::operator[], l_sort), flint/FLINT.md, flint/tests/corpus.py, experiments/langbench/results-flint.json.
