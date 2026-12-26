# Contributing

Thanks for helping. Three documents are binding for every contribution; please read them first:

- [GOVERNANCE.md](GOVERNANCE.md): the rule (behaviour is locked by frozen black-box checks; code is
  disposable), how decisions are made, and what every pull request must meet.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md): how we treat each other.
- [SECURITY.md](SECURITY.md): report vulnerabilities privately, never in a public issue.

**Claim an issue before you start.** Comment on it with how you plan to do it and wait until the
maintainer assigns it to you (it gets the `claimed` label).

## Setup

```
make setup    # npm install
make check    # the CLI loads and packages/nosrc/test passes; CI runs the same
```

`make check` does not build an app. nosrc's real test is a build with Claude, for example
`nosrc rebuild packages/nosrc/examples/board`; a change to how apps are built states the result of
one in its pull request. Read `.trail/learnings/` before changing direction.

## Pull requests

One change per pull request, linked to its issue, with its tests, and nothing unrelated. The pull
request template has the checklist. The maintainer reviews every pull request (`.github/CODEOWNERS`),
CI must pass on a branch that is up to date with `main`, every review conversation must be resolved,
and merges are squash or rebase.
