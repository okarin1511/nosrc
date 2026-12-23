---
title: Profile Flint with a 10x input before optimising; Python calls run on the main thread and exit without finalising
author: Aseem
date: 2026-12-23
branch: main
id: l-3a6e5060
scope: repo
status: active
src: agent
touches:
  - flint/runtime/flint_py.h
---

## Decided
Find Flint hot spots by running the binary on a 10x input and sampling it with macOS `sample`. Guessing missed twice: the hash and equality rewrites changed nothing, while the profile showed split() and libc++'s out-of-line std::sort were the cost. Programs that import Python modules run flint_main on the main thread, flush, and _exit(0) without finalising CPython.

## Tried and ruled out
- Counting tokens first so split() reserves once: it scanned every line twice and made logs slower. Replaced with a whitespace lookup table and a size-based reserve.
- Running Python programs on the 1 GB-stack worker thread with static Py handles: it segfaulted at exit (exit code 139).

## Watch out
- The Claude Code adoption test (does it pick Flint for prompts that never mention it) never ran; every session hit the usage limit. `flint init` is unproven until it does.
- Benchmark timings are noisy while anything else is busy (a brew install moved collatz from 29ms to 36ms).
- open(0)'s argument is never typed, so codegen must not look up its type first.

In the code: flint/runtime/flint_py.h (Py, py_init uses VIRTUAL_ENV), flintc.py (pymods, i_pycall, init, SKILL), runtime/flint.h (radix_i64, Slot, isws table), flint/.pyenv (uv venv with numpy, gitignored), test prompts in scratchpad flint-adopt.
