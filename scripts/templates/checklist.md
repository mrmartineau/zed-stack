# Zed Stack: checklist

The setup steps for this project, then the steps in [plan.md](plan.md), in order. Agents: read "Docs, plan and checklist" in `AGENTS.md` before you start.

## Start

- [ ] Read the brief in [plan.md](plan.md). If it is empty, ask the user what the project is for.
- [ ] Write the rest of [plan.md](plan.md): summary, milestones, risks and open questions. Ask the user to check it before you build.
- [ ] Add a section to this file for each milestone in the plan, with one item for each step. Put them after the setup sections, before "Finish".
- [ ] Write the root `README.md`: what the project is and how to run it.
- [ ] `pnpm install`, `pnpm check`, `pnpm build` and `pnpm test` pass.

<!-- app:web -->

## Web app (`apps/web`)

- [ ] The Worker `name` in `apps/web/wrangler.jsonc` is `zed-stack`.
- [ ] The Hyperdrive `id` in `apps/web/wrangler.jsonc` is not the template ID `61cb2d007c58420cad7f37a907240d32`. Zero sets it. If it did not, ask the user.
- [ ] Run the first database migration: `pnpm --filter web db:migrate`. It needs `DATABASE_URL` in `apps/web/.env`. Ask the user before you run it against production.
- [ ] Set the production `BETTER_AUTH_URL` in the `vars` of `apps/web/wrangler.jsonc` (the Worker URL or the custom domain). Local dev reads `apps/web/.env`, which overrides it.
- [ ] Write the app copy in `CONTENT` in `apps/web/src/constants.ts`.
- [ ] Replace the icons in `apps/web/public` and the colours in `apps/web/public/manifest.json`. Delete the TanStack logos if nothing uses them.
- [ ] Delete example code the project does not need. `apps/web/src/worker/profile.ts` is an example endpoint.
- [ ] First deploy works: push to `main`, open the Worker URL, sign up and sign in.

<!-- /app:web -->
<!-- app:site -->

## Marketing site (`apps/site`)

- [ ] The Worker `name` in `apps/site/wrangler.jsonc` is `zed-stack-site`.
- [ ] Set the name, description, contact email and nav in `apps/site/src/site.ts`.
- [ ] Replace `apps/site/public/favicon.svg` and `apps/site/public/favicon.ico`.
- [ ] Write the home, about and contact pages.
- [ ] First deploy works: push to `main` and open the Worker URL.
- [ ] Custom domain: ask the user for it, then add `routes` to `apps/site/wrangler.jsonc`.

<!-- /app:site -->
<!-- app:lib -->

## Package (`packages/lib`)

- [ ] The npm name `@mrmartineau/zed-stack` is free: `npm view @mrmartineau/zed-stack` gives a 404. If it is taken, ask the user for a new name.
- [ ] Set `description` and `keywords` in `packages/lib/package.json`.
- [ ] Replace the example in `packages/lib/src/index.ts` and its test.
- [ ] Write `packages/lib/README.md`. npm shows this file.
- [ ] First release: the user publishes the first version by hand (`npm publish` in `packages/lib`), then turns on trusted publishing: `npm trust github @mrmartineau/zed-stack --repo mrmartineau/zed-stack --file lib.yml --allow-publish`. Ask the user. It needs their npm login.

<!-- /app:lib -->
<!-- app:docs -->

## Docs site (`apps/docs`)

- [ ] The Worker `name` in `apps/docs/wrangler.jsonc` is `zed-stack-docs`.
- [ ] Set the title, description and links in `apps/docs/src/site.config.ts`.
- [ ] Write the getting-started guide in `apps/docs/src/pages/guides/`.
- [ ] Replace the example page in `apps/docs/src/pages/components/`.
- [ ] First deploy works: push to `main` and open the Worker URL.

<!-- /app:docs -->
<!-- app:ios -->

## iOS app (`apps/ios`)

- [ ] It builds: `xcodebuild -project apps/ios/ZedStack.xcodeproj -scheme ZedStack -destination 'generic/platform=iOS Simulator' build`.
- [ ] Turn on or delete each optional module in `apps/ios/ZedStack/Support/AppFeatures.swift` (in-app purchases, Claude API). Delete the folder of each module the app does not use.
- [ ] The home-screen name is "Zed Stack". If the user wants a different one, change `INFOPLIST_KEY_CFBundleDisplayName` in `apps/ios/ZedStack.xcodeproj/project.pbxproj` and `apps/ios/fastlane/metadata/en-GB/name.txt`.
- [ ] Replace the app icons in `apps/ios/ZedStack/Assets.xcassets`.
- [ ] Point `termsURL` and `privacyURL` in `apps/ios/ZedStack/Features/Purchases/PaywallView.swift`, and the URLs in `apps/ios/fastlane/metadata/en-GB/*_url.txt`, at this project's pages. If the project has `apps/site`, use its pages. App Review rejects a link that gives a 404.
- [ ] If the project has `apps/web`: the iOS app calls its `/api`. Turn on the better-auth [bearer plugin](https://www.better-auth.com/docs/plugins/bearer) so the app can sign in without cookies.
- [ ] Write the App Store listing in `apps/ios/fastlane/metadata/en-GB/`.
- [ ] Make the app in App Store Connect. Ask the user. It needs their Apple account.

<!-- /app:ios -->

## Finish

- [ ] Every item above is ticked. Tell the user the project is ready.
