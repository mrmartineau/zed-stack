# @mrmartineau/zed-stack

<!-- template-only:start -->

A starter for TypeScript npm packages: ESM + CJS dual output, Vite+ (`vp`) for format, lint, type check and tests, releases with semantic-release, and a docs site in `apps/docs` built with Astro + [ZUI](https://github.com/mrmartineau/zui). Replace this README with the package's own: npm shows it.

<!-- template-only:end -->

## Install

```bash
npm install @mrmartineau/zed-stack
```

## Usage

```ts
import { hello } from '@mrmartineau/zed-stack'

hello('world') // "Hello, world!"
```

## Development

Run these from the repo root:

```bash
pnpm install
pnpm --filter ./packages/lib dev    # rebuild on change
pnpm --filter ./packages/lib test
pnpm check                          # format, lint and type check
```

## Releasing

Run the **Lib release** workflow from the Actions tab. Version bumps follow [conventional commits](https://www.conventionalcommits.org/):

- `fix:` → patch
- `feat:` → minor
- `feat!:` or `BREAKING CHANGE:` → major

Release notes are added to the top of `CHANGELOG.md`.

The release job publishes with npm [trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC), not an `NPM_TOKEN`. npm tokens that bypass 2FA lose publish rights in January 2027, and a token without the bypass fails with `EOTP`. Trusted publishing works only for a package that already exists, so do this once per package:

```bash
cd packages/lib
npm login
pnpm run build
npm publish                 # first version, by hand, with your 2FA code
npm trust github @mrmartineau/zed-stack --repo mrmartineau/zed-stack --file lib.yml --allow-publish
```

After that, every release runs from the workflow.

## License

[ISC](https://choosealicense.com/licenses/isc/) © [Zander Martineau](https://zander.wtf)
