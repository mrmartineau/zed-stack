# ZStack: checklist

The steps in [plan.md](plan.md), in order. Tick each one when it is done.

## M1 · Monorepo

- [x] Copy the four starters into `apps/` and `packages/`, without their git history
- [x] One pnpm workspace, one lockfile, shared versions in the pnpm catalog
- [x] Vite+ in every app. Biome and Bun test removed
- [x] One template name per case (`zed-stack`, `Zed Stack`, `ZedStack`) in every app
- [x] `scripts/new-project.mjs` and its tests
- [x] CI: `ci.yml`, `cloudflare.yml` with one file per app, `lib.yml`
- [x] `AGENTS.md`, `README.md`, and the plan and checklist templates in `scripts/templates/`
- [x] Four projects made by the script (`web ios site`, `lib docs`, `site`, `ios`) pass install, check, build and test. The renamed iOS app builds in Xcode
- [ ] First commit. Waiting for the user
- [ ] Make the GitHub repo `mrmartineau/zed-stack` and push. Waiting for the user

## M2 · Zero uses the script

- [ ] Replace the `type` and `with_docs` inputs with one `apps` input
- [ ] Make the new repo with `gh repo create --private`
- [ ] Set up Node and pnpm, clone zed-stack, run `scripts/new-project.mjs` with `--brief "$IDEA"`
- [ ] Remove the "Strip docs site" and "Rename iOS project" steps
- [ ] Write the Hyperdrive ID into `apps/web/wrangler.jsonc` before the first push
- [ ] Set the Cloudflare secrets only for `web`, `site` or `docs`
- [ ] Kick-off issue: point Claude at `docs/plan.md` and `docs/checklist.md`, and drop the Cloudflare rename request
- [ ] Update Zero's `README.md`
- [ ] Make a `web site` project and an `ios site` project with Zero. The first deploy and the first PR preview of each work

## M3 · Retire the old starters

- [ ] Decide: archive the four old repos, or keep them as template repos. Waiting for the user
- [ ] Archive `zed-monorepo-starter`, after M2 and after the one-domain code is copied or added to the backlog. Waiting for the user
- [ ] `agent-skills/skills/ios-apps/SKILL.md`: start new apps from ZStack, not `zed-ios-app-starter`
- [ ] `agent-skills/skills/coding-standards/references/astro.md`: replace the `zed-astro-starter` reference, and drop "the starter uses PascalCase component files". ZStack uses kebab-case now
- [ ] `agent-skills/skills/review-code/references/missed-findings.md`: check its reference to an old starter
