# Releasing nosrc to npm

The package is `packages/nosrc`, published as `nosrc` (the name was free on npm when 0.1.0 was prepared).
Only a maintainer with the npm account can publish.

## Once

```sh
npm login                 # the account that will own the package
npm whoami                # check it
```

Turn on two-factor auth for publishing in the npm account settings.

## Each release

From the repo root, on an up-to-date `main` with a clean tree:

```sh
git pull --rebase
npm install
make check                # unit tests and the CLI loads
make pack-smoke           # packs nosrc, installs the tarball in a temp project, runs it through npx
```

Bump the version (0.1.0 is already set for the first release; for later ones pick patch, minor or major):

```sh
cd packages/nosrc
npm version patch --no-git-tag-version
cd ../..
git commit -am "nosrc <new version>"
```

Look at exactly what will be published. It should be LICENSE, README.md, bin/ and lib/: no examples,
bench results or `.nosrc` folders.

```sh
cd packages/nosrc
npm pack --dry-run
```

Publish and tag:

```sh
npm publish --access public          # from packages/nosrc; asks for the 2FA code
cd ../..
git tag nosrc-v$(node -p "require('./packages/nosrc/package.json').version")
git push && git push --tags
```

Check it from a clean directory:

```sh
cd "$(mktemp -d)" && npx nosrc@latest | head -3
```

## If something is wrong

Within 72 hours: `npm unpublish nosrc@<version>`. After that, publish a fixed patch version and run
`npm deprecate nosrc@<bad version> "<why>"`.
