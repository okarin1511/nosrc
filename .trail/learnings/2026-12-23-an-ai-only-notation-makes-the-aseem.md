---
title: "An AI-only notation makes the model think more, not less: minified Python cost 1.7x the tokens of normal Python, and no existing language gives Python's tokens…"
author: Aseem
date: 2026-12-23
branch: main
id: l-b0c378f6
scope: repo
status: active
src: agent
touches:
  - experiments/langbench/make_inputs.py
  - experiments/langbench/report.mjs
  - experiments/langbench/results-1798030033990.json
  - experiments/langbench/results-merged.json
  - experiments/langbench/run.mjs
  - experiments/langbench/shim/bits/stdc++.h
  - experiments/langbench/tasks.mjs
  - package.json
---

## Decided
The language direction is judged on agent-side cost only: output tokens (which include reasoning), generation time, compile time, pass rate and runtime. Measured with Sonnet, 6 CPU-heavy stdin tasks, 2 samples each, programs timed one at a time, best of 3. Median tokens and runtime vs the fastest: Python 438 / 12.9x, Codon 496 / 2.4x (3s compile), C++ 594 / 1.5x, Rust 607 / 1.2x, C 732 / 1.14x. Any new language has to beat about 440 tokens at about 1.2x.

## Tried and ruled out
Writing code for no human reader. "Minified Python" had 64% fewer characters of code but 734 tokens against 438, took 6.7s against 3.8s, passed 10/12 against 12/12, and ran slower. Most output tokens are reasoning, not code (Python: 610 characters over 438 tokens), and unfamiliar notation raises the reasoning. Familiarity is the compression.

## Watch out
- The harness first timed runs while 8 model calls ran in parallel, which added about 300ms to every run. Time programs afterwards, one at a time.
- Node runs .js as an ES module under this repo's package.json ("type": "module"), so CommonJS output needs .cjs.
- The model writes C++ against bits/stdc++.h, which Apple clang lacks; experiments/langbench/shim provides it.
- The wordfreq task text was ambiguous ("Lowercase ASCII letters"), so 8 of its failures are a spec problem, not the language's.
- Build times were measured while other calls ran, so they are rough.

In the code: experiments/langbench/run.mjs (`node run.mjs [samples] [langs]`, `retime`), report.mjs, tasks.mjs (LANGS, TASKS), results-merged.json, results-pymin.json. Codon 0.20.9 comes from the GitHub release; set CODON to its bin/codon.
