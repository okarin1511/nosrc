---
title: "Flint compiled to WebAssembly beats JavaScript only on integer-heavy code, so the browser target is for portability, not speed"
author: Aseem
date: 2026-12-23
branch: main
id: l-5132230b
scope: repo
status: active
src: agent
touches:
  - flint/flintc.py
---

## Decided
The --web / --wasm-node target stays, but the pitch is the same Flint code running in the browser, not speed. On V8 (Node), the 12 Claude-written benchmark programs as Flint WASM against Claude's own JavaScript, best of 3 including startup: collatz 124ms vs 475ms (3.8x faster), primes 0.85x, grid 0.78x, intervals 0.75x, logs 0.54x (450ms vs 244ms). Server-side native Flint (1.67x the fastest language) still beats Node (4.3x).

## Tried and ruled out
"Faster than JS in the browser" as a launch claim: it only holds for integer loops. Flint in WASM runs 2-3x slower than native Flint (logs 450ms vs 154ms), and V8 is already strong on typed-array floats and strings.

## Watch out
Not yet investigated why WASM is so far behind native: possible causes are -sALLOW_MEMORY_GROWTH with 64 MB bump chunks, NODERAWFS reads, and no LTO. The JS wordfreq answers were wrong (the ambiguous task text), so that row has no comparison.

In the code: flint/flintc.py build_web(node=True) via `flint build main.py --wasm-node -o wasm.cjs`; programs in experiments/langbench/out/*-flint-*.
