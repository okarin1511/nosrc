# nosrc

**Your app is its spec. Code is a build artifact.**

[![npm](https://img.shields.io/npm/v/nosrc)](https://www.npmjs.com/package/nosrc)
[![CI](https://github.com/okarin1511/nosrc/actions/workflows/ci.yml/badge.svg)](https://github.com/okarin1511/nosrc/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

```sh
npx nosrc new "a team chat app like Slack" chat && npx nosrc build chat
```

You describe an app in one Markdown file, `app.md`: what it is, its pages, and a list of behaviours a
person could check by using it ("After sending "Hello team" and reloading the page, "Hello team" is
still shown"). nosrc turns each behaviour into a browser check without looking at any code, freezes
those checks, and has Claude Code write the app and keep fixing it until every check passes. The
generated code is disposable: `nosrc rebuild` deletes it and builds the app again from `app.md` alone,
and the frozen checks say whether the result still behaves the same.

`nosrc new` writes that `app.md` for you from a one-line idea.

![A real session: nosrc new writes app.md from one line, nosrc build goes stage by stage to 45/45](docs/demo/session.svg)

That session, sped up: `nosrc new "build an open-source team chat app like Slack" chat`, then
`nosrc build chat --auto`, which took 824s and $2.95 ([cast](docs/demo/session.cast)). These are
screenshots of the app it built, each taken where a frozen check ended:

| a message sent | reactions from two people | a thread reply |
|---|---|---|
| ![](docs/demo/chat-message.png) | ![](docs/demo/chat-reactions.png) | ![](docs/demo/chat-thread.png) |

## Results on three one-line prompts

Claude Sonnet via Claude Code, `nosrc build --auto`, 3 fresh builds per prompt, median and range
(details, baselines and caveats in [packages/nosrc/bench/RESULTS.md](packages/nosrc/bench/RESULTS.md)):

| prompt | behaviours | passing | time | cost | rebuild from app.md alone |
|---|---|---|---|---|---|
| "build an open-source team chat app like Slack" | 45 in 6 stages | 44 (44–44) | 490s (411–650) | $2.83 ($2.19–2.96) | 45/45, $1.41 |
| "a personal finance tracker" | 43 in 6 stages | 42 (42–43) | 522s (439–536) | $2.74 ($2.67–2.75) | 43/43, $1.70 |
| "a recipe manager where I can save recipes and plan meals for the week" | 42 in 5 stages | 41 (41–42) | 403s (394–451) | $2.23 ($2.06–2.62) | 42/42, $1.03 |

Read these honestly:

- **Small sample.** Three builds per prompt and one rebuild each.
- **Every miss is a missing check, not a failing app.** In all 9 builds, every behaviour that had a
  frozen check passed. Each miss is a vague sentence whose check an independent reviewer rejected
  twice, so it went unchecked. `nosrc approve` now lists those behaviours with the reviewer's reason.
  Rewording one sentence per app there, done by a scripted author in the benchmark, took all three
  to 45/45, 43/43 and 42/42.
- **A plain `claude -p` given the same one-line idea scores 0 on these checks,** although it builds a
  working app. The checks lock visible names (a "Message" field, a list named "Messages"), and an app
  built without `app.md` doesn't use those names. So that comparison shows what `app.md` adds, not
  how good the code is.
- **Much of the gain is the spec itself.** A single `claude -p` given the full `app.md`, with the names
  the checks rely on, already gets 44/45, 30/43 and 24/42. The staged check-and-fix loop is worth the
  rest: 0, 13 and 18 behaviours.
- **Earlier stages stay protected.** When a later stage was seeded with an edit that silently drops
  every save, the earlier stages' frozen checks caught it (1–5 checks per app), and one fix round
  repaired it each time.

## Quickstart

You need Node 22+, [Claude Code](https://claude.com/claude-code) installed and logged in (`claude`
must work in your shell), and Chromium for Playwright. nosrc calls `claude -p` and spends from your
Claude account (about $2–3 per app above). `NOSRC_MODEL` picks the model (default `sonnet`).

```sh
git clone https://github.com/okarin1511/nosrc.git && cd nosrc
npm install
npx playwright install chromium

npx nosrc new "a habit tracker with streaks" habits   # writes habits/app.md; read and edit it
npx nosrc build habits                                # stops after each stage's new checks are compiled
npx nosrc approve habits                              # a local page: screenshot, sentence and steps per check
npx nosrc build habits                                # freezes what you approved, carries on
npx nosrc rebuild habits                              # delete the code, build again from app.md alone
npx nosrc status habits                               # each behaviour's state and the total spent, no model calls
```

`nosrc build --auto` freezes checks without asking you (the benchmarks use it). `nosrc build --budget 5`
stops cleanly once about $5 is spent, and the next build carries on where it stopped. To change an
app, edit `app.md` and build again: `nosrc status` shows which behaviours are new, removed, failing or
waiting for approval before anything is spent, and unchanged stages are not regenerated
([details](packages/nosrc/README.md#changing-an-app)). `nosrc check` reruns
every frozen check with no model calls, which is fast enough for CI; there is a GitHub Actions example
in [packages/nosrc/README.md](packages/nosrc/README.md#check-in-ci). The app ends up in
`habits/.nosrc/build/index.html`.

## How the frozen checks work

1. **Black-box.** Each behaviour sentence becomes a Playwright check, written by an agent that can only
   run one command: drive the running app in a fresh browser and print what a person sees (the
   accessibility tree). It cannot read the source. A lint rejects any check that uses CSS selectors,
   test ids, `page.evaluate` or storage.
2. **Reviewed.** A second agent that never sees the app reads each check next to its sentence and
   rejects checks that assert something the sentence doesn't say. In testing it caught a check that
   expected "DECAF" to match a search for "cof".
3. **Approved, then frozen.** `nosrc approve` serves a page on 127.0.0.1 showing each new check's
   sentence, steps and a screenshot of where it ended. Approved checks go into `.nosrc/checks/` and
   are committed. Rejected ones are recompiled with your note. Behaviours that ended up with no check
   are listed too: reword the sentence (which updates `app.md`) or paste a check you wrote. From then on the code is rebuilt to
   satisfy the checks, never the other way round.
4. **The author's words win.** Text in double quotes in `app.md` is decided by the author, so when
   the app shows something else, the app changes, not the check.
5. **Spec-complete.** Names the checks depend on that `app.md` doesn't state are written back into
   `app.md`, so a rebuild from `app.md` alone can meet them.

Builds go stage by stage (`### Stage N` headings under `## Behaviors`). Every earlier stage's checks
keep running, and a fix round edits the code in place, given the failing checks, their errors and
screenshots.

## Limits

- Web apps that keep their data in localStorage, or, when the idea needs it, ship a tiny local
  `server.mjs` (plain Node, no packages) so two tabs share data. That case has been measured once:
  a chat where two tabs see each other's messages reached 38/40 (40/40 on rebuild), and a live
  two-tab tic-tac-toe reached 30/31. Checks see behaviour, not mechanism: the game only switched
  from polling to server-sent events once a sentence said "within 300 milliseconds". No accounts,
  external services or deployment.
- A wrong check that gets frozen is worse than none, because the fix loop bends the app to pass it.
  That is why the review and approval steps exist.
- A vague behaviour can end up with no check at all. Write sentences that quote what a person sees.
- Every run spends real money on your Claude account; `--budget` caps a build, approximately (a
  single Claude run can overshoot its cap by a few cents). Builds are not deterministic; the frozen checks
  are what stays fixed.

## Also in this repo

- [`experiments/langbench`](experiments/langbench): what each programming language costs an AI agent
  in output tokens, generation time and run time.
- `.trail/learnings/`: decisions and dead ends from past work on this repo, with the reasons.

Related: [Flint](https://github.com/okarin1511/flintlang) compiles Python, the language agents write
best, to native code.

Apache-2.0. See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).
