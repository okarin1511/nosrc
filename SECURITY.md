# Security policy

## Reporting a vulnerability

Please report security problems **privately**, through GitHub:

1. Open the repository's [Security tab](https://github.com/okarin1511/nosrc/security).
2. Click **Report a vulnerability** and describe the problem.

Only the maintainer sees the report. Please do not open a public issue, pull request or discussion
for a vulnerability.

A useful report has the commit you ran, your OS and Node version, the `app.md` or command that shows
the problem, and what an attacker gains.

You can expect an acknowledgement within a week. Once a fix is ready we publish a GitHub security
advisory and credit you, unless you ask us not to.

## What counts

nosrc runs an AI agent that writes and executes code on your machine, drives the result in a
browser, and serves a local approval page. Examples of what we treat as vulnerabilities:

- the `nosrc approve` page being reachable from anywhere other than `127.0.0.1`, or accepting
  verdicts from another origin;
- a way for an `app.md`, a frozen check or generated app code to run commands outside the agent's
  intended sandbox or permissions, or to read files outside the example's directory;
- secrets, tokens or home-directory paths ending up in files nosrc writes that are meant to be
  committed (`.nosrc/checks/`, bench results).

A generated app that misbehaves, or a check that passes when it should fail, is a normal bug: please
file it with the [bug report form](https://github.com/okarin1511/nosrc/issues/new?template=bug_report.yml).

## Supported versions

nosrc is experimental and unreleased. Fixes go to `main`.
