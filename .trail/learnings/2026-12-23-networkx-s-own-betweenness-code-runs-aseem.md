---
title: "NetworkX's own betweenness code runs 7x faster under Flint with identical results; it took reference counting and dense int-key dicts"
author: Aseem
date: 2026-12-23
branch: main
id: l-fb3b288b
scope: repo
status: active
src: agent
touches:
  - flint/__pycache__/flintc.cpython-315.pyc
  - flint/flint_hybrid.py
  - flint/flintc.py
  - flint/runtime/flint.h
---

## Decided
NetworkX is the showcase: 17.5k stars, about 319M downloads a month, and slowness openly acknowledged (it has a backend system so other libraries can speed it up). Its `_single_source_shortest_path_basic` and `_accumulate_basic`, copied verbatim and run with `flint run` on a plain adjacency dict, give betweenness centrality 7.0x faster at 2,000 nodes and 7.2x at 4,000, matching networkx to 1e-11. Programs that import Python libraries now always run hybrid, so hot functions get native types instead of dynamic Python values.

## Tried and ruled out
- Never freeing memory: the NetworkX run peaked at 1 GB against CPython's 42 MB. Containers are now non-atomic reference-counted handles (Rc). That is complete, because a Flint type cannot contain itself, so no cycles. Native benchmark cost: 1.67x to 1.71x (noise).
- Hashing int keys. Dicts keyed by small non-negative ints now index an array directly (insertion order kept), with an inline fast path in Dict::operator[]. It took 3x to 7x. Watch the dense bound: BFS inserts its source node first, often a large id, so the bound is 16*size + 65536 slots, not relative to size alone.
- A whole-program native build when Python libraries are imported: everything became Py objects and Dict<Py,...> would not even compile.

## Watch out
- The remaining time is malloc/free of the per-source dicts and lists (P has one list per node per source). A pooled allocator is the next lever.
- The hybrid mutation check now only protects containers that came from Python: a callee may mutate what compiled code created (needed for _accumulate_basic).
- Each speed number is one run on a Barabasi-Albert graph (m=5, seed 1).

In the code: flint/examples/networkx/betweenness.py (`flint run ... 2000`, `--only-flint`), runtime/flint.h (Rc, DictImpl dense mode, Dict::operator[]), flint/flint_hybrid.py (mutates_params with callees), tests/dict_check.py, tests/sort_check.py.
