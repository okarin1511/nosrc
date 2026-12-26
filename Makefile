# `make setup` once. Flint lives in its own repo: clone https://github.com/okarin1511/flintlang next to this one.
.PHONY: setup check pack-smoke

setup:
	npm install

# nosrc's real test is building an app with Claude (nosrc rebuild packages/nosrc/examples/board); this only checks the CLI loads.
check:
	node packages/nosrc/bin/nosrc.mjs > /dev/null
	node --test packages/nosrc/test/*.test.mjs

# Pack nosrc, install the tarball in a temp project and run it through npx (needs Chromium: npx playwright install chromium).
pack-smoke:
	node packages/nosrc/scripts/pack-smoke.mjs
