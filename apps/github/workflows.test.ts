import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "yaml";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function workflow(phase: string) {
  return parse(read(`.github/workflows/${phase}.yaml`));
}

interface Step {
  if?: string;
  uses?: string;
  with?: Record<string, unknown>;
  run?: string;
  env?: Record<string, string>;
}

const mainOnly = "github.ref == 'refs/heads/main'";
// Jobs that can mint an OIDC token run in their own environment, sign or
// push, which only main can use, and run no repository code and no actions.
function expectMainJob(
  job: {
    if: string;
    environment: unknown;
    steps: Step[];
  },
  environment: "sign" | "push",
) {
  expect(job.if).toBe(mainOnly);
  expect(job.environment).toEqual({ name: environment, deployment: false });
  expect(job.steps.every((step) => step.uses === undefined)).toBe(true);
}

it.each(["check", "test"])(
  "keeps OIDC tokens out of public %s's All job",
  (phase) => {
    const data = workflow(phase);
    expect(Object.keys(data.jobs)).toEqual(["all", "sign"]);
    expect(data.permissions).toEqual({ contents: "read" });
    const job = data.jobs.all;
    expect(job.permissions).toBeUndefined();
    expect(job.environment).toBeUndefined();
    // Every job that runs repository code mounts the repository's own volume.
    expect(job["runs-on"]).toMatch(
      /;overrides\.cache-tag=repo-\$\{\{ github\.repository_id \}\}$/,
    );
    const steps = job.steps as Step[];
    expect(
      steps.find((step) => step.uses?.startsWith("actions/checkout@") === true)
        ?.with?.["persist-credentials"],
    ).toBe(false);
    // The pinned Worker binary runs the phase's script; the repository supplies none.
    expect(
      steps.find((step) =>
        new RegExp(`"\\$RUNNER_TEMP/factory-worker" ${phase}$`).test(
          step.run?.trim() ?? "",
        ),
      ),
    ).toBeDefined();
    expect(JSON.stringify(data)).not.toMatch(/\bsecrets\b|actions\/cache@/);
    // All only reads Cachix; Sign pushes what it built on main.
    expect(
      steps.find(
        (step) => step.uses?.startsWith("cachix/cachix-action@") === true,
      )?.with?.authToken,
    ).toBeUndefined();
    const sign = data.jobs.sign;
    expect(sign.needs).toBe("all");
    expectMainJob(sign, "sign");
    if (phase === "check") {
      expect(Object.keys(data.on).sort()).toEqual([
        "push",
        "workflow_dispatch",
      ]);
      expect(job.name).toBe("All");
      expect(job.if).toBeUndefined();
    }
  },
);

it("builds by hand on main, then signs and pushes the worker image", () => {
  const data = workflow("build");
  expect(data.on).toEqual({ workflow_dispatch: null });
  expect(data.concurrency["cancel-in-progress"]).toBe(false);
  expect(Object.keys(data.jobs)).toEqual(["build", "sign", "push-vcr"]);
  const build = data.jobs.build;
  expect(build.if.split(/\s*&&\s*/).sort()).toEqual([
    "github.event_name == 'workflow_dispatch'",
    mainOnly,
  ]);
  // Build runs the site's code, so it can't mint an OIDC token.
  expect(build.permissions).toBeUndefined();
  expect(build.environment).toBeUndefined();
  expect(
    (build.steps as Step[]).some((step) =>
      /"\$RUNNER_TEMP\/factory-worker" build --daemon 'worker=\.#worker-image'$/m.test(
        step.run ?? "",
      ),
    ),
  ).toBe(true);
  expectMainJob(data.jobs.sign, "sign");
  const push = data.jobs["push-vcr"];
  expect(push.needs).toBe("sign");
  expectMainJob(push, "push");
  expect(push.permissions).toEqual({ contents: "read", "id-token": "write" });
  const env = (push.steps as Step[]).at(-1)?.env;
  expect(env).toMatchObject({
    QUANTILE_FACTORY_VERCEL_TEAM_ID: "team_SWcJOnIajY83F2vPJLzgUMDe",
    QUANTILE_FACTORY_VERCEL_TEAM_SLUG: "quantile-co",
    QUANTILE_FACTORY_VERCEL_PROJECT: "quantile-co",
  });
  expect(JSON.stringify(data)).not.toMatch(/\bsecrets\.|\bvars\./);
});
