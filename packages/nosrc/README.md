# nosrc

**Your app is its spec. Code is a build artifact, like machine code.**

You write `app.md`: what the app is, plus a list of behaviours a person would check by using it.
`nosrc build` compiles it into a working app and keeps fixing it until every behaviour passes in a
real browser. Nobody reads the generated code. Delete it whenever you like.

```
$ nosrc rebuild examples/board        # rm -rf the code, regenerate from app.md alone
compiling 7 behaviours into an app…

round 1: 7/7 behaviours pass
  ✓ The page shows three columns titled "To do", "Doing" and "Done"
  ✓ Typing "Write launch post" into the "New card" field and pressing Enter adds a card with that text to "To do"
  ✓ Each card has a "Move right" button that moves it to the next column; a card in "Done" has no "Move right" button
  …
16s · 2,138 output tokens · $0.11
```

## Why this works when "the LLM is the compiler" usually doesn't

An LLM is not deterministic, so the same spec never produces the same code. Compilers are trusted
because they preserve **behaviour**, not because their output is identical. So nosrc locks behaviour, not code:

1. Each behaviour is compiled **black-box** into a browser check, from the sentence and what the running
   app shows, never from the source. The check can't be bent to fit the code.
2. Checks are **frozen** once written (`.nosrc/checks/`, committed). They're the contract. The code is
   rebuilt to satisfy them, never the other way round.
3. The generated code (`.nosrc/build/`) is gitignored. Rebuilding from scratch is the test that the spec
   is complete.

## Broad prompts

```
nosrc new "build an open-source team chat app like Slack" examples/chat   # app.md: pages, data, 45 behaviours in 6 stages
nosrc build examples/chat      # stage by stage; stops when a stage's new checks need approval
nosrc approve examples/chat    # a local page: screenshot, sentence and steps per new check; approve or reject
nosrc build examples/chat      # freezes approved checks, recompiles rejected ones with your note, carries on
nosrc build examples/chat --auto   # freeze checks unreviewed (what the benchmarks do)
nosrc rebuild examples/chat    # delete the code, build again from app.md alone
nosrc review examples/chat     # an app-blind second reading of every frozen check
nosrc names examples/chat      # names the checks rely on that app.md does not state
```

Behaviours under `### Stage N: ...` headings are built in order. Each stage's checks are compiled by an
agent that can only run `probe.mjs` (drive the app in a browser, print its accessibility tree), then
reviewed against their sentence without the app, then shown to you for approval (`nosrc approve` serves a
page on 127.0.0.1; verdicts go to `.nosrc/checks/approvals.json`), and only then frozen. A frozen check is
the contract, so a wrong one is worse than none: the fix loop will bend the app to pass it. A fix round edits the code in place and
gets the failing checks, their errors and screenshots. Names the checks rely on are written back into
app.md under "## Names the checks rely on". Results on three broad prompts, a seeded-regression proof (`bench/regress.mjs`) and the approval flow
(`bench/approve-e2e.mjs`): [bench/RESULTS.md](bench/RESULTS.md).

## Layout

```
app.md              the only source file
.nosrc/checks/      frozen behaviour checks (commit these)
.nosrc/build/       generated app (disposable)
.nosrc/shots/       a screenshot per behaviour from the last run
```

## Run

Needs Node 22+ and Claude Code signed in (`claude`). `NOSRC_MODEL` picks the model (default `sonnet`).

```sh
npm install
node bin/nosrc.mjs build examples/board
node bin/nosrc.mjs rebuild examples/board
node bin/nosrc.mjs check examples/board
```

Early prototype: static web apps only (localStorage), every number from one run.
