---
title: "Flint now lives only in the public flintlang repo, and two sessions sharing one checkout can silently drop commits"
author: Aseem
date: 2026-12-24
branch: main
cost: { minutes: 30, tokens: 396371 }
id: l-fbccb27b
scope: repo
status: active
src: agent
touches:
  - ".github/workflows/ci.yml"
  - Makefile
  - README.md
  - experiments/langbench/tasks.mjs
---

## Decided
- Flint and nx-flint were removed from this repo because keeping two copies had already caused drift: a closeness fix landed here while the public repo had moved six commits ahead. flintlang is the only home now. langbench finds Flint in a sibling flintlang checkout, or through FLINT=.

## Watch out
- Two Claude sessions worked in this same checkout at once. One had switched to a fix branch, so a commit meant for main landed on that branch, and it was reset away later; otherwise it would have been lost. Recovered from the reflog by cherry-picking. Check `git branch --show-current` before committing here, because the other session can move HEAD underneath you; parallel sessions should each get their own git worktree.

In the code: experiments/langbench/tasks.mjs (FLINT env, ../../../flintlang path); Makefile and CI now only cover packages/nosrc.
