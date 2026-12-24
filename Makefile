# `make setup` once. Flint lives in its own repo: clone https://github.com/okarin1511/flintlang next to this one.
.PHONY: setup check

setup:
	npm install

# nosrc's real test is building an app with Claude (nosrc rebuild packages/nosrc/examples/board); this only checks the CLI loads.
check:
	node packages/nosrc/bin/nosrc.mjs > /dev/null
	node --test packages/nosrc/test/*.test.mjs
