# quantile.co repository guide

quantile.co is the public `quantile-co/quantile.co` marketing site.

**Maintain this file as a lightweight navigation index.** Only add or update
pointers to repository entry points. Do not add policies, decisions, runbooks,
implementation details or session notes here; Git history keeps them.

**README edits require explicit approval.** Preserve approved marketing copy.

## Repository map

- [README.md](README.md): setup and development entry points.
- [package.json](package.json): `pnpm dev`, `pnpm test`, `pnpm run build` and the Storybook commands.
- [flake.nix](flake.nix), [nix/](nix/) and [.envrc](.envrc): Factory tooling, managed files and the pinned shell.
- [apps/web/](apps/web/): the Next application, in the Langfuse web layout under `src/`.
- [apps/web/.storybook/](apps/web/.storybook/): Storybook configuration.
- [apps/github/](apps/github/): tests for the generated workflows.
- [packages/testing/](packages/testing/): browser-test support.
- [nix/worker/](nix/worker/): the worker daemon image.
- [vercel.ts](vercel.ts): Vercel deployment configuration.
- [.github/workflows/](.github/workflows/): Check, Test, Build, Audit and Renovate.
- [.agents/](.agents/): Factory-managed orb setup and resume hooks.
- `apps/web/node_modules/next/dist/docs/`: version-matched Next.js guides.
- `quantile-brand` skill: regenerates the brand files in `apps/web/src/app/` and `apps/web/public/images/brand/`.
