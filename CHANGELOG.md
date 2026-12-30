# Changelog

Changes to the [`nosrc`](https://www.npmjs.com/package/nosrc) npm package. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.0] - 2026-12-30

### Added

- `nosrc status [dir]`: where every behaviour in `app.md` stands (frozen and passing, failing in
  the last run, waiting for approval, no check and why, or new), which frozen checks `app.md` no
  longer has, how each stage relates to the last build, and the total spent on the app. Reads
  `.nosrc/` only: no model calls, no browser.
- `nosrc build` prints what an edited `app.md` will cost before its first model call: behaviours
  that need a check, checks it will delete, and stages that changed and run again.
- `nosrc build --budget <usd>` (and `nosrc rebuild --budget <usd>`): one spend cap across every
  Claude run in the build. Each run's own cap is lowered to what is left, no run starts once it is
  spent, and a check or review cut short by it is thrown away rather than frozen. The build stops
  with exit code 3 and the next build resumes at the stage that was cut short.
- `.nosrc/state.json` records `spent`, the total dollars spent building the app, across builds,
  rebuilds and builds stopped by an error.
- `.nosrc/report.json` lists the behaviours that passed (`passing`) as well as the failing ones.

### Changed

- A stage whose code was generated is recorded right away, so a build stopped later in that stage
  (by its budget or an error) goes straight to the stage's checks next time instead of generating
  it again.

## [0.1.0] - 2026-12-30

First release: `nosrc new`, `build`, `rebuild`, `approve`, `review`, `names`, `serve` and `check`.

[Unreleased]: https://github.com/okarin1511/nosrc/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/okarin1511/nosrc/releases/tag/v0.2.0
[0.1.0]: https://www.npmjs.com/package/nosrc/v/0.1.0
