# zed-stack-site

An opinionated [Astro](https://astro.build) starter, ready to deploy to Cloudflare Workers.

## What's included

- **[Astro 7](https://astro.build)** — static output by default
- **[ZUI](https://github.com/mrmartineau/zui)** — CSS-first UI library (`@mrmartineau/zui`) with Astro component wrappers, design tokens, and a built-in reset/base layer
- **[Vite+](https://viteplus.dev)** — unified toolchain (`vp`) for formatting, linting, type checking, and testing
- **[Cloudflare Workers](https://developers.cloudflare.com/workers/)** — via the `@astrojs/cloudflare` adapter, with static assets served from a Worker
- **GitHub Actions** — deploy on push to `main`, a preview deploy for every PR, plus an [Aikido safe-chain](https://github.com/AikidoSec/safe-chain) supply-chain scan on every branch

## Project structure

```text
/
├── public/                 # Static assets, copied verbatim
├── src/
│   ├── components/
│   │   ├── masthead.astro  # Site header with navigation
│   │   └── footer.astro    # Copyright + current year
│   ├── layouts/
│   │   └── base-layout.astro # Wraps every page; ZUI CSS, head slot, masthead, footer
│   ├── pages/              # Routes map to files in this directory
│   │   ├── index.astro
│   │   ├── about.astro     # Placeholder content to replace
│   │   ├── contact.astro   # Email link from src/site.ts
│   │   └── 404.astro       # Served by the Worker for unknown URLs
│   ├── styles/
│   │   └── global.css      # ZUI import + theme token overrides
│   └── site.ts             # Site name, description, email, nav links
├── astro.config.mjs        # Astro + Cloudflare adapter config
└── wrangler.jsonc          # Cloudflare Worker config
```

## Starting a new project

1. Set the site name, description, contact email and nav links in `src/site.ts`.
2. Replace the placeholder text in `src/pages/about.astro` and `src/pages/contact.astro`.
3. Set your brand colours and fonts as ZUI token overrides in `src/styles/global.css`.

## Layout

Every page wraps itself in `BaseLayout`, which pulls in the ZUI stylesheet and renders the masthead and footer:

```astro
---
import BaseLayout from '../layouts/base-layout.astro'
---

<BaseLayout title="Page title" description="Optional meta description">
  <link slot="head" rel="preload" href="…" />  <!-- optional extra head content -->
  <p>Page content</p>
</BaseLayout>
```

`title` becomes `Page title · Site name`. Leave it out on the home page to show only the site name. `description` falls back to the one in `src/site.ts`.

Styling comes from ZUI: use its components (`@mrmartineau/zui/astro`), design tokens (`--space-*`, `--color-*`, `--step-*`, …), and utility classes rather than hard-coded values. ZUI owns the CSS reset and base layer.

## Commands

Run these in `apps/site`, or from the repo root with `pnpm --filter site <script>`:

| Command        | Action                                                     |
| :------------- | :--------------------------------------------------------- |
| `pnpm dev`     | Start the dev server at `https://zed-stack-site.localhost` |
| `pnpm build`   | Build the production site to `./dist/`                     |
| `pnpm preview` | Preview the build locally                                  |
| `pnpm deploy`  | Build and deploy to Cloudflare (needs local auth)          |

`pnpm dev` needs [portless](https://github.com/vercel-labs/portless) on your `PATH`. Without it, run `pnpm astro dev` and open `http://localhost:4321`.

Install and check from the repo root: `pnpm install` and `pnpm check`.

## Deployment

Pushing a change in `apps/site` to `main` (or running the _Site_ workflow by hand) builds the site and deploys it to Cloudflare Workers with [`cloudflare/wrangler-action`](https://github.com/cloudflare/wrangler-action). Static files are served as Worker assets from `dist/client`.

When you run the workflow by hand, two checkboxes relax the Aikido safe-chain install:

- **skip_package_age** — allow packages newer than safe-chain's minimum age.
- **skip_safe_chain** — install without safe-chain at all. Use this only when its service is down.

### PR previews

Every pull request uploads a preview version of the Worker (`wrangler versions upload`) without touching production. Each PR gets a stable URL, `https://pr-<number>-<worker-name>.<subdomain>.workers.dev`, posted as a comment on the PR and updated on each push. PRs from forks are skipped because they can't read the repository secrets.

### One-time setup

Both workflows use the same two repository secrets.

1. **Create an API token.** In the Cloudflare dashboard, go to _My Profile → API Tokens → Create Token_ and use the **Edit Cloudflare Workers** template. Copy the token; it's only shown once.
2. **Find your account ID.** It's on the _Workers & Pages_ overview page in the dashboard, or run `pnpm wrangler whoami`.
3. **Add both as repository secrets**, either in GitHub (_Settings → Secrets and variables → Actions → New repository secret_) or with the GitHub CLI:

   ```sh
   gh secret set CLOUDFLARE_API_TOKEN
   gh secret set CLOUDFLARE_ACCOUNT_ID
   ```

   Each command prompts for the value, so it stays out of your shell history.

4. **Deploy to production once** by pushing to `main`. Preview uploads fail until the Worker exists.
5. Keep `workers.dev` enabled for the Worker (it's on by default). Preview URLs need it.
6. If the project was ever connected to Cloudflare's built-in Git integration, disable it so the two deploy paths don't conflict.

## More Astro packages

Other Astro tools I have made:

- [astro-git-dates](https://github.com/mrmartineau/astro-git-dates): set content collection dates from git history
- [astro-d1-search](https://github.com/mrmartineau/astro-d1-search): site search for Astro backed by Cloudflare D1
- [astro-d1-reactions](https://github.com/mrmartineau/astro-d1-reactions): page reactions, unique reads and reader highlights, kept in Cloudflare D1
- [ZUI](https://github.com/mrmartineau/zui): a CSS-first UI library with Astro (and React, Solid, Svelte, Vue) components
