# nosrc

Experiments in software that AI agents write and nobody reads. Private.

| Package | What it is |
|---|---|
| [`packages/flint`](packages/flint) | Flint: Python syntax compiled to native code, with a CPython fallback. The language models write. |
| [`packages/nx-flint`](packages/nx-flint) | A NetworkX backend built on Flint: NetworkX's algorithms 27-52x faster, identical results. |
| [`packages/nosrc`](packages/nosrc) | nosrc: an app is its spec (`app.md`); code is a disposable build artifact checked by frozen browser tests. |
| [`experiments/langbench`](experiments/langbench) | How many tokens and how much run time each language costs when Claude writes it. |

```
make setup     # .venv (uv) with both Python packages editable, plus npm install
make test      # Flint, nx-flint, and NetworkX's own tests against the flint backend
make bench-nx  # nx-flint vs NetworkX on SNAP graphs
```

`.trail/learnings/` records decisions and dead ends from past sessions; read it before changing direction.
