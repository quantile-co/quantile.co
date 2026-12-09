// Vercel runs this file at build time, with the deployed commit in
// VERCEL_GIT_COMMIT_SHA. The worker daemon runs the image Build pushed for that
// commit, so a deployment fails unless Build published the same revision.
// biome-ignore lint/style/noProcessEnv: Vercel's build sets the deployed commit.
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? "";

export const config = {
  git: { deploymentEnabled: { "**": false, production: true } },
  services: { web: { root: "apps/web/", framework: "nextjs" } },
  rewrites: [{ source: "/(.*)", destination: { service: "web" } }],
  daemons: {
    worker: {
      image: `vcr.vercel.com/quantile-co/quantile-co/worker:${revision}`,
      instances: { iad1: 1 },
      resources: { requests: { memory: "1Gi" } },
    },
  },
};
