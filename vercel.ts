import { mkdirSync, writeFileSync } from "node:fs";

// Vercel runs this file at build time, with the deployed commit in
// VERCEL_GIT_COMMIT_SHA. It writes the worker daemon's Containerfile to start
// from the image Build pushed for that commit, so a deployment fails unless
// Build published the same revision.
// oxlint-disable-next-line node/no-process-env -- Vercel's build sets the deployed commit.
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? "";
mkdirSync("worker", { recursive: true });
writeFileSync(
  "worker/Containerfile",
  `FROM vcr.vercel.com/quantile-co/quantile-co/worker:${revision}\nUSER 65534:65534\n`,
);

export const config = {
  git: { deploymentEnabled: { "**": false, production: true } },
  services: { web: { root: "apps/web/", framework: "nextjs" } },
  rewrites: [{ source: "/(.*)", destination: { service: "web" } }],
  daemons: {
    worker: {
      root: "worker/",
      entrypoint: "Containerfile",
      instances: { iad1: 1 },
      resources: { requests: { memory: "1Gi" } },
    },
  },
};
