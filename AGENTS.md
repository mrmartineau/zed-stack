# AGENTS.md

Guide for AI agents in this repo. Each app also has its own guide: read it before you change that app.

<!-- template-only:start -->

## This repo is the template

This repo (ZStack) holds Zander's starter apps in one pnpm workspace. [Zero](https://github.com/mrmartineau/zero) makes new projects from it with `scripts/new-project.mjs`. A new project has the same layout, with only the apps it needs.

When you change zed-stack:

- Keep the template names. The script renames these three, and only these:

  | Name        | Becomes (for `plant-tracker`) | Used for                                 |
  | ----------- | ----------------------------- | ---------------------------------------- |
  | `zed-stack` | `plant-tracker`               | package, Worker, portless and repo names |
  | `Zed Stack` | `Plant Tracker`               | names that people see                    |
  | `ZedStack`  | `PlantTracker`                | Xcode target, Swift types, bundle ID     |

- Do not write the name in another form (`zedStack`, `zed_stack`, `ZEDSTACK`). The script fails when it finds one in a new project.
- Text that only fits the template goes inside a pair of `template-only:start` and `template-only:end` HTML comments. Text that only fits one app goes inside a pair of `app:web` and `/app:web` HTML comments (use the app's name). The script removes these blocks, in Markdown files only. Copy a pair from `scripts/templates/checklist.md`.
- Each app's deploy workflow is `.github/workflows/<app>.yml`. The script deletes it when the app is not picked.
- A new value that each project must change (an ID, a URL, a name): make the script change it, add a test in `scripts/new-project.test.mjs`, and add an item to `scripts/templates/checklist.md` that checks it.
- A new project's `docs/plan.md` and `docs/checklist.md` come from `scripts/templates/`. The `docs/plan.md` and `docs/checklist.md` in this repo are ZStack's own. The script never copies them.
- Docs for one app go in `docs/<app>/`. The script deletes that folder when the app is not picked.
- After you change the script, run `pnpm test:template`.

<!-- template-only:end -->

## Apps

<!-- app:web -->

- `apps/web`: React app. Its Cloudflare Worker also serves the API (`/api`) for every client, the iOS app too. Worker: `zed-stack`. Guide: `apps/web/AGENTS.md`.

<!-- /app:web -->
<!-- app:site -->

- `apps/site`: Astro marketing site. Worker: `zed-stack-site`. Guide: `apps/site/AGENTS.md`.

<!-- /app:site -->
<!-- app:docs -->

- `apps/docs`: Astro docs site for `packages/lib`. Worker: `zed-stack-docs`. Guide: `packages/lib/AGENTS.md`.

<!-- /app:docs -->
<!-- app:ios -->

- `apps/ios`: SwiftUI iOS app. Ships with fastlane. Guide: `apps/ios/README.md`.

<!-- /app:ios -->
<!-- app:lib -->

- `packages/lib`: npm package `@mrmartineau/zed-stack`. Guide: `packages/lib/AGENTS.md`.

<!-- /app:lib -->

## Docs, plan and checklist

All docs live in the root `docs/` folder, not inside the apps. A project is one product, even when it has a web app, an iOS app and a site.

- `docs/plan.md` is the one plan for the whole project: the brief, a summary, how the apps fit together, a section for each app, the milestones, and the risks and open questions.
- `docs/checklist.md` lists the steps: first the setup, then the steps for each milestone in the plan, in order.
- `docs/<app>/` holds the docs for one app, named after its folder: `docs/web/`, `docs/ios/`. For example, `docs/web/setup.md`.
- When an app's section in the plan grows longer than about a page, move it to `docs/<app>/plan.md` and leave a link in its place. The milestones stay in `docs/plan.md`.

How to use them:

- Read both files at the start of each session.
- If the user gives you no other task, do the first item in the checklist that is not ticked.
- Tick an item (`- [x]`) in the same commit as its work. Tick it only after you checked that the work is correct.
- If an item does not apply, tick it and give the reason: `- [x] ~~Item~~ Not needed: the app has no paid features.`
- If you find more work, add it as a new item. If the plan changes, change `docs/plan.md` first, then the checklist.
- If an item needs the user (an account, a secret, a payment, a domain), do not guess. Ask the user, and write "Waiting for the user" after the item.

## Names

Zero made this project from the ZStack template, with its `scripts/new-project.mjs`. That script renames every template name: Worker names, package names, portless names, the Xcode target and the bundle ID. It also gives the rate limiter a new ID.

- No name from the template may stay in this project. If you find one (text with "zed" then "stack"), rename it, and tell the user. The ZStack script has a bug.
- The Worker name is the `name` in each `apps/*/wrangler.jsonc`. If you change it after the first deploy, Cloudflare makes a new Worker and the old one keeps running. Ask the user first.

## Cloudflare

- Each web app has its own Worker and its own `wrangler.jsonc`. The Worker code lives in the app: the Cloudflare Vite plugin in `apps/web`, the Astro Cloudflare adapter in `apps/site` and `apps/docs`.
- The API lives in the `apps/web` Worker. Other clients, like the iOS app, call it. Do not make a second API Worker unless the user asks.
- Do not run `wrangler deploy` or a `deploy` script. CI deploys on a push to `main`. Ask the user first.

## Commands

Run these from the repo root.

| Command                 | What it does                                    |
| ----------------------- | ----------------------------------------------- |
| `pnpm install`          | Install every app. One lockfile, at the root.   |
| `pnpm dev`              | Start every dev server.                         |
| `pnpm --filter web dev` | Start one app. Use the folder name of the app.  |
| `pnpm check`            | Format, lint and type check (`vp check --fix`). |
| `pnpm build`            | Build every app.                                |
| `pnpm test`             | Test every app.                                 |

Before you say a task is done, run `pnpm check`, `pnpm build` and `pnpm test`, and tell the user what they said.

## Tools

- pnpm only. Do not use npm or yarn.
- A dependency that two or more apps use gets one version in `catalog:` in `pnpm-workspace.yaml`. The apps use `"catalog:"` as the version.
- Vite+ (`vp`) formats, lints, type checks and runs tests. Its config is the root `vite.config.ts`. Import from `vite-plus` and `vite-plus/test`, not from `vite` or `vitest`. A lint rule checks this.
- Follow the `coding-standards` skill. Where an app's guide and the skill disagree, the app's guide wins.

## CI

- `.github/workflows/ci.yml`: check, build and test on every push.
- `.github/workflows/<app>.yml`: deploy the app to Cloudflare on a push to `main`, and upload a preview for each PR. `cloudflare.yml` holds the shared steps.
- `.github/workflows/lib.yml`: release `packages/lib` to npm. Run it by hand.
