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
no job environment or reusable secrets, and only job-local writable caches. Fork
pull requests require GitHub approval for all external contributors before Check
gets a runner. Keep the required `All` job in Check; the release verifier reads
that exact job from the successful push run for the reviewed SHA.

Manual immutable-source Build, protected-main Plan and exact Apply are distinct
from these checks. A source merge or passing Check does **not** authorize
Build, Plan or Apply; require separate explicit review before each production
phase. Preserve WIF, state locks, provenance and release immutability. Do not
commit credentials, state, saved plans or customer payloads.

Release runs on every `main` push: full tests, then the Nix worker image
(`.#worker-image`) pushed to Vercel Container Registry with registry-only OIDC,
then a CI-generated, fast-forward commit on `production`. That commit is the
tested `main` tree with `worker/Containerfile` pinned by digest and
`.github/workflows/` removed, and its message records `Source-Commit` and
`Worker-Image`. Failed, superseded or rewound runs never move `production`.
`vercel.json` lets Vercel build only `production`; Production domain
auto-assignment stays off, so a Vercel Owner promotes or rolls back. Never push
to `production` by hand. Release publishes nothing until its public Vercel
identifiers are set.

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

[.pi/mcp.json](.pi/mcp.json) shares the official hosted Pangram and Copyleaks
servers with every checkout. Use Pi's built-in MCP support; no extra extension,
skill, API key or server installation is needed. Start Pi from the repository
root in the pinned development shell and approve project trust when prompted.
Each developer then signs in with their own accounts on the machine running Pi:

```sh
pi mcp login pangram
pi mcp login copyleaks_app
pi mcp list
```

OAuth credentials stay outside the repository in `~/.pi/agent/mcp-auth.json`
(or the configured Pi agent directory). Do not commit or share them. In an
existing session, run `/reload`, then `/mcp` to inspect connections or sign in.
Herdr sessions use the same project configuration when launched from this checkout.
A personal MCP adapter that replaces `/mcp` must be disabled to use native support.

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
