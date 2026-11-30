# Zed Stack

<!-- template-only:start -->

Zander's starter apps in one pnpm workspace. [Zero](https://github.com/mrmartineau/zero) makes new projects from it.

## Make a new project

```sh
node scripts/new-project.mjs <name> <app...> [--brief <text>] [--dest <dir>] [--no-install]
node scripts/new-project.mjs plant-tracker web site --brief "Track when to water my plants"
```

The script copies this repo to `../<name>` with only the apps you pick. It renames every template name (Worker, package, portless, Xcode and bundle ID names), gives the rate limiter a new ID, and prunes the lockfile. It writes `docs/plan.md` (with the brief) and `docs/checklist.md` from `scripts/templates/`. It fails if a template name is left. Then work through `docs/checklist.md` in the new project.

| Apps           | For                                                  |
| -------------- | ---------------------------------------------------- |
| `web site`     | A web app with a marketing site                      |
| `ios site`     | An iOS app with a marketing site                     |
| `web ios site` | An iOS app and a web app. The iOS app calls its API. |
| `lib docs`     | An npm package with a docs site                      |
| `site`         | A website                                            |

These starters were separate repos before: `zed-stack-starter` (now `apps/web`), `zed-astro-starter` (`apps/site`), `zed-package-starter` (`packages/lib` and `apps/docs`) and `zed-ios-app-starter` (`apps/ios`).

<!-- template-only:end -->

## Apps

<!-- app:web -->

- [`apps/web`](apps/web): React 19, TanStack Router and Query, Hono API, Drizzle and Postgres through Hyperdrive, better-auth. Runs on a Cloudflare Worker.

<!-- /app:web -->
<!-- app:site -->

- [`apps/site`](apps/site): Astro marketing site on a Cloudflare Worker.

<!-- /app:site -->
<!-- app:docs -->

- [`apps/docs`](apps/docs): Astro docs site for the package, on a Cloudflare Worker.

<!-- /app:docs -->
<!-- app:ios -->

- [`apps/ios`](apps/ios): SwiftUI iOS app. Ships with fastlane.

<!-- /app:ios -->
<!-- app:lib -->

- [`packages/lib`](packages/lib): TypeScript npm package, ESM and CJS.

<!-- /app:lib -->

## Commands

```sh
pnpm install            # install every app
pnpm dev                # start every dev server
pnpm --filter web dev   # start one app
pnpm check              # format, lint and type check
pnpm build              # build every app
pnpm test               # test every app
```

## Deploys

Each web app deploys to its own Cloudflare Worker on a push to `main`, and uploads a preview for each PR. The repo needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.
