# Governance

These rules are binding for every change to this repository, from anyone. They are short on purpose.

## The rule

**Behaviour is locked by frozen black-box checks; code is disposable.** An app's source is its
`app.md`. Each behaviour in it is compiled into a browser check from the sentence and what the running
app shows, never from the generated code, and once a check is approved and frozen
(`.nosrc/checks/`) it is the contract. Generated code (`.nosrc/build/`) is rebuilt to satisfy the
checks, never the other way round.

So, in practice:

- **Never edit a frozen check to make a build pass.** A frozen check changes only when the behaviour
  it locks changes, through `app.md` and `nosrc approve`, and the pull request says so.
- **Never hand-edit or commit generated code.** If an app is wrong, fix `app.md`, the checks, or nosrc
  itself, and rebuild. Rebuilding from scratch is the test that a spec is complete.
- **Checks stay black-box.** Anything that lets the check compiler or reviewer see the app's source
  breaks the contract and is not merged.
- **Claims carry numbers.** Results are reported the way `bench/RESULTS.md` reports them: checks
  passed out of total, fix rounds, time and cost, from a real run.

Every decision below is made against this rule first.

## Who decides

nosrc is maintained by Aseem Khandekar ([@okarin1511](https://github.com/okarin1511)), who has final
say on what is merged, on the direction of the project, and on how these rules are read.
`.github/CODEOWNERS` makes the maintainer's review required on every pull request.

## How decisions are made

- **Small changes** (a bug fix, a test, docs) are decided in the pull request.
- **Anything larger** (a change to how checks are compiled, reviewed, approved or frozen, a new
  command, a new example app, a new dependency) starts as an issue. The maintainer agrees the
  approach there before code is written.
- **Disagreements** are settled with evidence: a run (spec, checks, output) that shows the problem, or
  before/after bench numbers. If it is still open, the maintainer decides and says why.
- **Decisions and dead ends** are written down in `.trail/learnings/`. Read it before proposing a
  change of direction.

## Claim an issue before you work on it

To avoid two people building the same thing:

1. Comment on the issue that you want to take it, with a sentence on how you plan to do it.
2. Wait for the maintainer to **assign** it to you. Only then start; the `claimed` label marks it.
3. If there is no visible progress (a draft PR or an update) for 14 days, the issue may be unassigned
   so someone else can take it. Just comment if you need more time.

A pull request for an issue that is assigned to someone else, or that was never discussed when the
issue needed discussion, may be closed without review.

## What every pull request must meet

- **One change per pull request.** A fix and a refactor are two pull requests. Nothing unrelated:
  no drive-by reformatting, renames or dependency bumps.
- **Linked to an issue** (`Fixes #N`), except for trivial fixes such as a typo.
- **Tests.** A change to nosrc's own code adds or updates a test in `packages/nosrc/test/`, and
  `make check` passes locally and in CI. A change to how apps are built also states the result of a
  real build of at least one example (`nosrc rebuild packages/nosrc/examples/board`, or the relevant
  bench).
- **Bench and cost changes carry numbers.** Anything that claims better pass rates, fewer fix rounds,
  less time or lower cost states before/after figures from real runs.
- **No secrets or personal paths** in committed files, including bench results.

## How changes reach `main`

`main` is protected. Pull requests need the CI checks to pass on an up-to-date branch, an approving
review from the code owner, and every review conversation resolved; history is linear (squash or
rebase merges), and force pushes and branch deletion are blocked. The maintainer, as repository
admin, can push directly to `main` and is held to the same rules above in what he pushes.

## Conduct and security

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md). Vulnerabilities are reported
privately as described in [SECURITY.md](SECURITY.md), never in a public issue.

## Changing these rules

Changes to this file go through a pull request like any other change, and need the maintainer's approval.
