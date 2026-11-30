# Package guide (`packages/lib` and `apps/docs`)

A TypeScript npm package and its docs site.

| Part        | Where          | What it is                                                                            |
| ----------- | -------------- | ------------------------------------------------------------------------------------- |
| npm package | `packages/lib` | The publishable package (`@mrmartineau/zed-stack`). ESM + CJS dual output via tsdown. |
| Docs site   | `apps/docs`    | Astro site using `@mrmartineau/zui-theme`, deployed to Cloudflare Workers.            |

Read the root `AGENTS.md` first. It has the commands, tools and CI for the whole repo.

## Commands

Run these from the repo root.

```sh
pnpm --filter ./packages/lib build   # build the package (tsdown → dist/)
pnpm --filter ./packages/lib dev     # rebuild on change
pnpm --filter ./packages/lib test    # vp test (src/*.test.ts)
pnpm --filter docs dev               # docs dev server (portless + astro dev)
pnpm --filter docs build             # build the docs site
pnpm check                           # format, lint and type check the whole repo
```

## The package (`packages/lib/src/`)

- Source in `src/index.ts`. Tests sit next to it as `src/*.test.ts`. Import test helpers from `vite-plus/test`.
- `build` writes ESM (`index.mjs`), CJS (`index.cjs`) and `.d.ts` types into `dist/`. Only `dist/` is published (the `files` field).
- Releases add notes to the top of `packages/lib/CHANGELOG.md` (`@semantic-release/changelog`). The docs site shows it at `/changelog`.

## The docs site (`apps/docs`)

Astro + `@mrmartineau/zui-theme` (a docs theme built on ZUI). Static output, served as assets from a Cloudflare Worker.

### Writing documentation

Pages are MDX files under `apps/docs/src/pages/<section>/`. Navigation is file-based: the sidebar and footer build themselves from the pages. There is no nav config.

To add a page, create `apps/docs/src/pages/<section>/<slug>.mdx`:

```mdx
---
layout: ../../layouts/Layout.astro
title: My page
description: One-line summary shown under the heading.
order: 2
---

import { Demo } from '@mrmartineau/zui-theme/astro'

## Usage

<Demo html={`<button class="zui-button">Click me</button>`}>
  <button class="zui-button">Click me</button>
</Demo>
```

Frontmatter (from the theme):

- `title`: sidebar label, page heading and `<title>`. Required.
- `description`: sub-heading and meta description.
- `order`: position in the section (ascending).
- `sectionOrder`: on a section's `index.mdx`, orders the whole section.

A new top-level folder under `src/pages/` becomes a new sidebar section. Useful theme components: `Demo` (live preview + tabbed source), `CopyCode`, `TokenGrid`/`TokenRow`, `Section`, `Subtitle`.

### Site chrome

- `apps/docs/src/site.config.ts`: title, description, version badge, social links, theme switcher. Update `version` when the package version changes.
- `apps/docs/src/layouts/Layout.astro`: a thin wrapper over the theme's `DocsLayout`. The `import.meta.glob` calls must stay in this file, so paths resolve against this project's `src/pages`. It also sets the cascade layer order inline in the `<head>`. Astro puts a page's own styles before the theme's stylesheet, so the order cannot live in a CSS file. Put page and component styles in `@layer components { … }`.
- `apps/docs/src/pages/index.astro`: landing page (hero + section card grids).
- `apps/docs/astro.config.mjs`: Cloudflare adapter (`output: 'static'`), MDX, Shiki code themes.

## CI

- `.github/workflows/ci.yml`: check, build and test on every push.
- `.github/workflows/docs.yml`: deploys the `zed-stack-docs` Worker on a push to `main` that changes `apps/docs`, and uploads a preview for each PR.
- `.github/workflows/lib.yml`: run by hand. semantic-release publishes the package to npm. The version comes from conventional commits (`fix:` patch, `feat:` minor, `feat!:` or `BREAKING CHANGE:` major). npm auth is trusted publishing (OIDC), so there is no `NPM_TOKEN` secret. The first version is published by hand (`npm publish` in `packages/lib`). Then link the repo: `npm trust github <name> --repo <owner>/<repo> --file lib.yml --allow-publish`.

## Gotchas

- **semantic-release reads every commit in the repo**, not only the ones that change `packages/lib`. A `feat:` commit in another app also makes a new minor version of the package.
- **semantic-release** commits the version bump back to `main` with `[skip ci]`. Do not edit `version` in `packages/lib/package.json` by hand.
- **Changelog**: `apps/docs/src/pages/changelog.astro` imports `packages/lib/CHANGELOG.md`. Do not delete or move that file.
- **Worker name** is in `apps/docs/wrangler.jsonc` (`zed-stack-docs`). If you change it, Cloudflare deploys a new Worker instead of updating the old one.
- **Docs build output** goes to `apps/docs/dist/client` (the Cloudflare adapter splits client and server). `wrangler.jsonc` points there. Do not change one without the other.
