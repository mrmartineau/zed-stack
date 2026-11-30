# ZStack: project plan

## Summary

ZStack is Zander's set of starter apps in one pnpm workspace. Zero, the project factory, makes each new project from it. A new project is one repo with only the apps it needs, all renamed, with its own plan and checklist in `docs/`.

Before this repo, each starter was its own repo: `zed-stack-starter`, `zed-astro-starter`, `zed-package-starter` and `zed-ios-app-starter`. Zero copied one of them, and often left template names behind, mostly the Cloudflare Worker names.

## Decisions

Made on 2026-11-30.

- **One repo per project, many apps.** `apps/web`, `apps/site`, `apps/docs`, `apps/ios` and `packages/lib`. A project made from ZStack has the same layout, without the apps it does not use.
- **The API lives in the `apps/web` Worker.** The iOS app calls it. A separate API Worker comes only when a project needs one.
- **The rename script lives here**, next to the templates (`scripts/new-project.mjs`). Zero runs it. The names to replace cannot drift from the templates, which happened with the iOS rename in Zero.
- **All docs live in the root `docs/` folder.** One plan for the whole project (`docs/plan.md`), with a section for each app, and one checklist (`docs/checklist.md`). Docs for one app go in `docs/<app>/`, such as `docs/web/setup.md`. An app's section moves to `docs/<app>/plan.md` only when it grows past about a page. The new-project plan and checklist come from `scripts/templates/`.
- **Vite+ in every app** for format, lint, type check and tests. Single quotes, no semicolons, as in the old web starter. Biome and Bun test are gone.
- **Fresh copy**, without the git history of the four old repos. They stay as they are until Zero uses this repo.

## Milestones

### M1 · Monorepo

The four starters in one workspace, with the new-project script and its tests. Done when four projects made by the script each pass install, check, build and test.

### M2 · Zero uses the script

Zero makes a new project from this repo, not from the four old template repos. Done when Zero makes a `web site` project and an `ios site` project, and the first deploy and the first PR preview of each work.

Changes in Zero (`.github/workflows/create-project.yml`):

- The `type` and `with_docs` inputs become one `apps` input: a list such as `web site`.
- `gh repo create --private` makes an empty repo. GitHub's "generate from template" cannot copy only some folders.
- Set up Node and pnpm, clone zed-stack, then run `node scripts/new-project.mjs "$NAME" $APPS --brief "$IDEA" --dest out`.
- Remove the "Strip docs site" and "Rename iOS project" steps. The script does both.
- Write the Hyperdrive ID into `apps/web/wrangler.jsonc` before the first push, so the project starts with one commit.
- Set the Cloudflare secrets only when the apps include `web`, `site` or `docs`.
- The kick-off issue points Claude at `docs/plan.md` and `docs/checklist.md`, and no longer asks it to rename the Cloudflare project.

### M3 · Retire the old starters

Nothing points at the four old repos any more.

## Backlog

- The production `BETTER_AUTH_URL` in `apps/web/wrangler.jsonc` is a manual step. Better: an empty value in `vars`, so better-auth uses the URL of the request, like the PR previews do.
- Vite+ 1.4.0 is out. The repo uses 1.0.0.
- `pnpm install` shows peer dependency warnings (`pnpm peers check`).
- semantic-release reads every commit in the repo, so a `feat:` commit in another app also makes a new version of `packages/lib`.
- An API-only Worker template, for an iOS app that needs a backend but has no web app.
- One domain for `apps/web` and `apps/site`: the web Worker gets every request, keeps the app paths and `/api`, and sends the rest to the site through a `SITE` service binding. Both then share the sign-in cookie. `zed-monorepo-starter` has a working version (`apps/web/src/worker/index.ts` and its README).
- `apps/site` is static. A site that needs server code must switch to `output: 'server'` and add `main` to `wrangler.jsonc`.

## Risks and open questions

- The workflows have not run on GitHub yet. The first real run may show problems, mostly in `cloudflare.yml` (wrangler in a pnpm workspace, the preview comment).
- If zed-stack is a private repo, Zero's `FACTORY_GH_PAT` must be able to read it.
- Open: archive the four old repos, or keep them as GitHub template repos? Ask Zander.
- `zed-monorepo-starter` (private, October 2026) was an earlier try at this monorepo. Zero's open PR #1 builds from it. M2 moves that PR to ZStack, and M3 archives the old repo.
