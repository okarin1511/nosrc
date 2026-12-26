# `make setup` once. Flint lives in its own repo: clone https://github.com/okarin1511/flintlang next to this one.
.PHONY: setup check pack-smoke check-board

setup:
	npm install

# nosrc's real test is building an app with Claude (nosrc rebuild packages/nosrc/examples/board); this only checks the CLI loads.
check:
	node packages/nosrc/bin/nosrc.mjs > /dev/null
	node --test packages/nosrc/test/*.test.mjs

# Pack nosrc, install the tarball in a temp project and run it through npx (needs Chromium: npx playwright install chromium).
pack-smoke:
	node packages/nosrc/scripts/pack-smoke.mjs

# What a project's CI runs: the board example's frozen checks against a build nosrc made once (test/fixtures), no model calls.
check-board:
	node packages/nosrc/bin/nosrc.mjs check packages/nosrc/examples/board --app packages/nosrc/test/fixtures/board-build
