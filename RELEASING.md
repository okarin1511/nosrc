# Releasing nosrc to npm

The package is `packages/nosrc`, published as [`nosrc`](https://www.npmjs.com/package/nosrc).
0.1.0 was published by hand. Every later release is published by `.github/workflows/release.yml`
with npm trusted publishing: GitHub Actions proves who it is to npm with OIDC, so no npm token is
stored anywhere and nobody needs to run `npm publish` locally.

## Once (done by the maintainer on npmjs.com)

On https://www.npmjs.com/package/nosrc/access, under **Trusted Publisher**, choose **GitHub Actions**:

- Organization or user: `okarin1511`
- Repository: `nosrc`
- Workflow filename: `release.yml`
- Environment name: `npm`

The `npm` environment on GitHub only accepts `v*` tags and waits for the maintainer's approval.

## Each release

1. Bump the version in `packages/nosrc/package.json` (`npm version patch --no-git-tag-version`
   from `packages/nosrc`), move the `Unreleased` entries in `CHANGELOG.md` under the new version,
   commit and push.
2. Create a GitHub release tagged `v<version>` and publish it.
3. The workflow checks that the tag matches, runs `make check` and `make pack-smoke`, then waits for
   approval on the `npm` environment before `npm publish`.

Check it from a clean directory:

```sh
cd "$(mktemp -d)" && npx nosrc@latest | head -3
```

## If something is wrong

Within 72 hours: `npm unpublish nosrc@<version>`. After that, publish a fixed patch version and run
`npm deprecate nosrc@<bad version> "<why>"`.
