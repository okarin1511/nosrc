# nosrc

**Your app is its spec. Code is a build artifact.**

You write `app.md`: what the app is, plus behaviours a person would check by using it. nosrc turns
each behaviour into a frozen, black-box browser check, then has Claude Code build the app and fix it
until every check passes. You never need to read the generated code, and you can delete it whenever
you like. Results, the pitch and caveats are in the [repository README](https://github.com/okarin1511/nosrc#readme) and
[bench/RESULTS.md](https://github.com/okarin1511/nosrc/blob/main/packages/nosrc/bench/RESULTS.md).

Requires Node 22+, Claude Code logged in (`claude -p` must work), and `npx playwright install chromium`.
`NOSRC_MODEL` picks the model (default `sonnet`). Every command that builds spends from your Claude account.

## Commands

```
nosrc new "<idea>" <dir>         write dir/app.md from a one-line idea: pages, data, 30-50 behaviours in stages
nosrc build [dir] [--auto]       build stage by stage; stops when a stage's new checks need approval, unless --auto
nosrc serve [dir]                run the built app (with its server.mjs, if it has one)
nosrc approve [dir]              a page on 127.0.0.1: approve or reject each new check (screenshot, sentence, steps)
nosrc rebuild [dir]              delete the generated code, build again from app.md alone (checks stay frozen)
nosrc check [dir] [--app <dir>]  run the frozen checks against the build, or against any other index.html app
nosrc review [dir]               an app-blind reviewer re-reads every frozen check against its sentence
nosrc names [dir] [--write]      names the checks rely on that app.md doesn't state; --write adds them to app.md
```

## app.md

```markdown
# Pocket Board

A one-page kanban board for one person. The board survives a reload.

## Behaviors

### Stage 1: Core
- The page shows three columns titled "To do", "Doing" and "Done"
- Typing "Write launch post" into the "New card" field and pressing Enter adds a card with that text to "To do"

### Stage 2: Moving cards
- Each card has a "Move right" button that moves it to the next column
```

Everything above `## Behaviors` is free text the builder reads. Each bullet is one behaviour. It is
checked from a fresh visit with empty storage, so it must state its own setup and quote the visible
names a person would use. `### ` headings split the behaviours into stages built in order; without
headings the whole list is one stage. A behaviour's check is keyed by the hash of its sentence, so
editing a sentence gives it a new check.

Text in double quotes is decided by the author: labels, headings, messages and sample data. The
check asserts it, the reviewer never rejects a check for asserting it, and when the app shows
something else, a fix round changes the app. So if a behaviour is vague ("shows its ingredients"),
quote what you want ("shows the ingredients "Buckwheat flour" and "Oat milk""). In
`bench/author-text.mjs` that change made the app swap its sample data in one fix round.

A behaviour with a time bound in milliseconds ("within 300 milliseconds") has its check run three
times, and it must pass every time, so a slower mechanism can't pass by luck.

## Check in CI

`nosrc check` runs every frozen check against what is on disk: no model calls, no Claude account,
a few seconds (31 checks in 5s). It exits 1 if any behaviour fails or has no check, and under
GitHub Actions it adds an annotation per failure. The build is gitignored by default, so in CI
either commit `.nosrc/build/` (remove it from `.gitignore`) or point `--app` at the directory you
deploy.

```yaml
# .github/workflows/behaviours.yml
name: behaviours
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm install --no-save nosrc        # until nosrc is on npm: clone okarin1511/nosrc and use its bin/nosrc.mjs
      - run: npx playwright install --with-deps chromium
      - run: npx nosrc check my-app             # or: npx nosrc check my-app --app dist
```

## What a build does

For each stage:

1. **Generate or extend.** Claude Code writes or extends the app in `.nosrc/build/`, given app.md and the
   frozen checks so far. A stage that already passed and hasn't changed is skipped.
2. **Compile checks, black-box.** An agent writes one Playwright check per new behaviour. It may only
   run `node probe.mjs <file>`, which drives the running app in a fresh browser and prints the
   accessibility tree where the check ended. It never sees the source. A lint rejects CSS/XPath,
   test ids, `page.evaluate`, storage access and imports.
3. **Review.** A second agent, without the app, rejects checks that assert something their sentence
   doesn't say. Rejected checks get one retry; a check rejected twice leaves its behaviour unchecked,
   and the build reports it.
4. **Approve.** Without `--auto`, new checks wait in `.nosrc/pending/` with a screenshot and the build
   stops. `nosrc approve` records your verdicts in `.nosrc/checks/approvals.json`. The next build
   freezes approved checks and recompiles rejected ones with your note.
5. **Run and fix.** Every check from stage 1 to this stage runs. Failures (with errors and screenshots)
   go to a fix round that edits the code in place, up to 3 rounds (`NOSRC_FIX_ROUNDS`). Breaking an
   earlier stage counts as a regression and is reported.
6. **Names.** Accessible names the checks rely on that app.md doesn't state are appended under
   `## Names the checks rely on`, so app.md alone stays the whole contract.

## Files

```
app.md                     the only source file
.nosrc/checks/*.mjs        frozen checks (commit these)
.nosrc/checks/approvals.json   your verdicts (commit this)
.nosrc/state.json          which stages are built and passing (commit this)
.nosrc/build/              generated app (gitignored, disposable)
.nosrc/pending/            checks waiting for approval, with screenshots
.nosrc/shots/              a screenshot per behaviour from the last run
.nosrc/report.json         per-stage numbers from the last build
```

## Examples

`examples/board` (7 behaviours, hand-written), plus three written by `nosrc new` from one line each:
`examples/chat`, `examples/finance` and `examples/recipes`. Their checks are committed and their code
is not. `npx nosrc rebuild examples/chat` regenerates the chat app from its app.md.

## Benchmarks

```sh
node bench/baseline.mjs examples/chat "<idea>" [--spec]   # one plain claude -p, scored on the frozen checks
node bench/variance.mjs examples/chat 2                   # a fresh build in an empty directory
node bench/regress.mjs examples/chat                      # seed a regression in the last stage; is it caught and repaired?
node bench/approve-e2e.mjs                                # the approval flow end to end on examples/board
node bench/report.mjs                                     # bench/results/*.json -> bench/RESULTS.md
```

## Limits

Web apps in plain HTML, CSS and JavaScript with state in localStorage, or with a tiny `server.mjs` when
the spec needs data shared between tabs: plain Node, no packages, listening on `PORT`, data under
`DATA_DIR`. Each check gets its own fresh server, and checks can open a second tab with `newPage()`.
`nosrc serve` runs the built app. No accounts, external services or deployment.
Builds are not deterministic; the frozen checks are what stays fixed. A wrong frozen check forces a
wrong app, which is why review and approval exist.
