---
title: "nosrc went public with its history intact, because rewriting it would break the clones other sessions work in"
author: Aseem
date: 2026-12-26
branch: main
id: l-56f6a35a
scope: repo
status: active
src: agent
touches:
  - package.json
  - packages/nosrc/package.json
---

## Decided
- nosrc was made public on Aseem's call, because the broad-prompt results made it worth showing. Before flipping it, history and files were scanned for secrets (none) and home-directory paths were stripped from the langbench results, because they leaked the local username.
- Licensed Apache-2.0 to match flintlang, so contributors can legally use and change it.

## Tried and ruled out
- Rewriting history to drop the early "Co-Authored-By: Claude" lines (Aseem's own repos take no AI attribution). Ruled out because three checkouts work on this repo at once (the main folder, nosrc-agent, nosrc-gov) and a rewrite would break all of them. New commits carry no attribution.

## Watch out
- Never commit absolute /Users paths: benchmark JSON records working directories, so strip them before committing results.

In the code: LICENSE, license fields in package.json and packages/nosrc/package.json, experiments/langbench/results-*.json.
