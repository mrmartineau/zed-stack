# Docs site

The docs site for `packages/lib`: Astro, [`@mrmartineau/zui-theme`](https://www.npmjs.com/package/@mrmartineau/zui-theme), static output on a Cloudflare Worker (`zed-stack-docs`).

The guide for writing pages is in `packages/lib/AGENTS.md`.

| Command                    | Action                                                     |
| :------------------------- | :--------------------------------------------------------- |
| `pnpm --filter docs dev`   | Start the dev server at `https://zed-stack-docs.localhost` |
| `pnpm --filter docs build` | Build the site to `apps/docs/dist/`                        |

`pnpm dev` needs [portless](https://github.com/vercel-labs/portless) on your `PATH`. Without it, run `pnpm --filter docs astro dev` and open `http://localhost:4321`.

`.github/workflows/docs.yml` deploys on a push to `main`, and uploads a preview for each PR.
