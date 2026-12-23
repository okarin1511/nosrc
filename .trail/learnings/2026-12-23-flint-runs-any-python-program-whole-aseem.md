---
title: "Flint runs any Python program: whole-program native when possible, otherwise CPython with loop-heavy functions compiled on first call"
author: Aseem
date: 2026-12-23
branch: main
id: l-19fd93d8
scope: repo
status: active
src: agent
touches:
  - flint/flintc.py
  - flint/runtime/flint.h
  - flint/runtime/flint_py.h
  - flint/tests/corpus.py
---

## Decided
`flint run app.py` compiles the whole program natively; if anything is unsupported it runs app.py under CPython and wraps each top-level function that contains a loop. On first call the argument types are read off the actual values, and the function plus its top-level callees is compiled into a CPython extension for that signature (cached in ~/.cache/flint). Results: every real Python program in the benchmark (12/12) runs correctly. A mixed program (dataclass, try/except, hot loops) went from 3.2s to 0.18s with identical output.

## Tried and ruled out
Trusting 64-bit ints in hybrid mode: Python ints grow. Extensions build with -DFLINT_EXT, where every int add, sub and mul is overflow-checked (ck_add etc.); on overflow the call reruns in CPython, with stdin replayed. In native builds ck_* are plain operations, so they cost nothing.

## Watch out
- Granularity is the function. Claude writes whole programs inside one main(), so a single unsupported line (`.append` bound to a local, bytearray.rfind, join over a Python list) keeps the whole hot loop in CPython. Those programs ran only 1-1.5x faster. Next: compile the hot loops inside an uncompilable function (loop outlining).
- A function that mutates its arguments (directly or through an alias), rebinds a global, or receives non-ASCII strings stays in CPython, so semantics never change.
- Loop-free functions are not wrapped: converting arguments at the boundary would cost more than it saves.
- The extension is built against the running interpreter's headers (sysconfig), so it works with whatever Python or venv the user runs.

In the code: flint/flint_hybrid.py (Hybrid.compile, wrap, mutates_params, type_sig), flint/flintc.py (ext_cpp, build_ext, FALLBACK, the run fallback in main), runtime/flint.h (FLINT_EXT die, ck_*, g_out_hook, g_in_hook), runtime/flint_py.h (from_py, py_out_hook, py_in_hook). Report: `FLINT_REPORT=1 flint run app.py`.
