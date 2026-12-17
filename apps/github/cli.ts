import {
  build,
  CommandFailure,
  processRunner,
} from "@quantile-co/factory-github";
import { Command } from "commander";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === "") throw new Error(`Missing ${name}`);
  return value;
}

const abort = new AbortController();
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.once(signal, () => abort.abort());

const program = new Command();
program
  .command("build")
  .description("Publish the worker image tagged with this main revision")
  .action(async () => {
    // Nix and skopeo never get the OIDC request token.
    const {
      ACTIONS_ID_TOKEN_REQUEST_URL: _oidcUrl,
      ACTIONS_ID_TOKEN_REQUEST_TOKEN: _oidcToken,
      ...child
    } = process.env;
    await build(
      {
        sha: required("GITHUB_SHA"),
        oidc: {
          url: required("ACTIONS_ID_TOKEN_REQUEST_URL"),
          token: required("ACTIONS_ID_TOKEN_REQUEST_TOKEN"),
        },
        team: {
          id: required("VERCEL_TEAM_ID"),
          slug: required("VERCEL_TEAM_SLUG"),
        },
        project: required("VERCEL_PROJECT"),
        daemons: [{ name: "worker", installable: ".#worker-image" }],
        scratchDirectory: required("RUNNER_TEMP"),
        summaryFile: required("GITHUB_STEP_SUMMARY"),
        signal: abort.signal,
      },
      processRunner(child),
    );
  });
try {
  await program.parseAsync();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = error instanceof CommandFailure ? error.exitCode : 1;
}
