---
title: Claude Code picks Flint unprompted once the skill and CLAUDE.md line are installed; in the browser Flint matches JavaScript on float loops rather than beating…
author: Aseem
date: 2026-12-23
branch: main
id: l-b4b69fc7
scope: repo
status: active
src: agent
touches:
  - flint/flintc.py
  - flint/runtime/flint.h
---

## Decided
`flint init` (a skill plus one CLAUDE.md line) is how Flint becomes the default: 3 of 3 neutral prompts ("write a program that...", never mentioning Flint) wrote Flint and ran it with `flint run`, with 0 Python runs. Their compile errors became the fix list: a user global `out` colliding with the runtime's output buffer (user globals are now gv_), `if s and ok` with mixed types, and `open(path)` / `with`. `flint build --web` compiles to WebAssembly with em++; `@export` functions get extern "C" wrappers, and returned lists reach JS as a Float64Array view of WASM memory.

## Tried and ruled out
Pitching WASM as a speed win on numeric float loops. 20,000 particles per step: Flint 0.071ms against hand-written JS 0.064ms (0.89x). V8's JIT already handles typed-array float loops well; the gap should be in dict, string and int-heavy code, which has not been measured in the browser.

## Watch out
- Use em++, not emcc: emcc does not link libc++ (undefined __cxa_guard_acquire).
- 64-bit ints cross into JS as BigInt; export wrappers return int results as double.
- The first em++ build takes about 8s while Emscripten builds its system-library cache.
- Each adoption number is one run per prompt.

In the code: flint/flintc.py (init, SKILL, CLAUDE_LINE, build_web, Fn.export), flint/runtime/flint.h (File, f_open, g_argv), flint/examples/web/{particles.py,index.html}, flint/tests/web_check.mjs (`node flint/tests/web_check.mjs out.png`).
