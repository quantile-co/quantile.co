# Project knowledge index

This is **public** `quantile-co/quantile.co`. Read affected source/tests before
changes.
Never copy private infrastructure or DNS guidance here. Current source is
authoritative, not recalled memory or historical guides.

**README edits require explicit approval.** Preserve approved marketing copy.
Keep this root index; do not recreate nested `AGENTS.md` files.

The application has a consulting letter at `/`, `/brand` downloads and a minimal
404. The homepage has no header and only centered, stacked copyright/theme
controls at the bottom. Brand and 404 share a header pairing
the home wordmark with an arrow-free “Book a call” CTA, plus the theme footer. Newsletter, article, subscription and campaign UI/routes are removed.
There is no Checkout, webhook, transactional email, welcome route or application
database. Preserve approved copy. Source cleanup does not establish production
retirement.

Check and manual main-only Test use Factory’s public context: read-only contents,
no job environment or reusable secrets, and job-local writable caches plus Cachix,
whose writer token the runner profile's egress policy injects. Check runs only
on pushes and manual dispatches: push to a branch, wait for `All`, then push the
same SHA to `main`. Keep the required `All` job in Check; `main` requires it on
the exact pushed commit.

Manual main-only Build, protected-main Plan and exact Apply are distinct from
these checks. A source merge or passing Check does **not** authorize Build,
Plan or Apply; require separate explicit review before each production phase.
Preserve WIF, state locks and provenance. Do not commit credentials, state,
saved plans or customer payloads.

Test, Build and release are manual, and nothing enforces their order. Release
a revision in three steps: run Test on `main`; run Build on `main`, which pushes
the Nix worker image (`.#worker-image`) to Vercel Container Registry tagged with
that revision, using registry-only OIDC; then an owner pushes the same revision
to `production`. Build never writes to Git. Factory's `build` in
`@quantile-co/factory-github` does the publishing; `apps/github/cli.ts` supplies
only this site's Vercel team, project and daemon. `worker/Containerfile` builds
FROM the image tagged with `VERCEL_GIT_COMMIT_SHA`, so a deployment fails unless
Build published that revision. `vercel.json` lets Vercel build only
`production`, and Production domain auto-assignment is on, so the push to
`production` is the release; roll back in Vercel. The `production` rulesets let
only repository admins create or update the branch, and only by signed
fast-forward. Build publishes to the `quantile-co` Vercel project; its team
registry policy admits only Build on `main`.

Do not write Markdown memory files or memory commits. Legacy `.pi/memory/`
and its memory-only QMD collection are retired; do not recreate them. Runtime activation
requires separate approval and a fresh session, not resuming legacy transcripts.
Never retain credentials, state, saved plans or customer payloads.

Human setup: [README.md](README.md). Development: `pnpm dev`.
Checks and tests: `pnpm test`. Build: `pnpm run build`.
Brand asset generation: `pnpm run build:assets`.
Local component explorer: `pnpm storybook`; static build: `pnpm build:storybook`;
pinned-browser stories: `pnpm test:storybook`. Configuration lives in
[apps/web/.storybook/](apps/web/.storybook/). Stories are colocated and match the
source basename/case (`Header.stories.tsx`, reserved `page.stories.tsx`). React
components use PascalCase; framework-reserved filenames stay unchanged.
Stories import production UI/theme/assets; the preview replaces only root document
and provider mounting, omitting analytics. Fathom remains covered by its browser
tests, not a visual story. Theme, responsive and interaction stories are not a
complete visual regression baseline; no hosted visual service is configured.

Server tracing uses the full `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` URL when supplied. Deployment packaging and endpoint selection do not belong in this repository.

## Writing audit MCP servers

[.pi/mcp.json](.pi/mcp.json) lists the official hosted Pangram and Copyleaks
servers. Pi, which read it, is retired, and Amp does not read this file; no Amp
setup for these servers exists yet. Each developer signs in with their own
accounts, and OAuth credentials never enter the repository.

[Pangram](https://www.pangram.com/solutions/mcp) uses developer API credits, not
dashboard scans. [Copyleaks](https://docs.copyleaks.com/mcp/overview) requires an
active paid balance. Configuration does not authenticate accounts or run scans.
Only submit explicitly requested content for audits: scans send text to external
services and may consume credits. Never upload secrets or customer payloads.
Do not add scans to shell hooks, checks or CI.

## Repository map

- [flake.nix](flake.nix) and [nix/](nix/): Factory tooling and managed-file sources.
- [.envrc](.envrc): pinned direnv shell and managed-file entry point.
- [package.json](package.json): workspace commands.
- [apps/web/](apps/web/): Next application, configuration, assets and tests.
- [apps/repo/](apps/repo/): repository checks and fixes.
- [apps/github/](apps/github/): source releases, worker publication, `production` updates and saved-plan transport.
- [.agents/](.agents/): Factory-managed Amp orb setup and resume hooks.
- [packages/brand/](packages/brand/): shared asset generator and CLI.
- [packages/testing/](packages/testing/): reusable browser-test support.
- [apps/web/next.config.ts](apps/web/next.config.ts): Next configuration and headers.
- [nix/worker/](nix/worker/) and [worker/](worker/): Nix worker image and its Vercel daemon Containerfile.
- [vercel.json](vercel.json): `production`-only Git builds, the web service and the worker daemon.
- [tf/](tf/): repository/state infrastructure, not application hosting.
- [.github/workflows/](.github/workflows/): checks, source releases and protected infrastructure.

Before changing Next.js code, read the relevant version-matched guide under
`apps/web/node_modules/next/dist/docs/`. The documented `agentRules: false`
setting prevents app-local generated guides; this root index remains canonical.
