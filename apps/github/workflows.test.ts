import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "yaml";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function workflow(phase: string) {
  return parse(read(`.github/workflows/${phase}.yaml`));
}

it.each(["check", "test"])(
  "keeps public %s read-only with job-local caches",
  (phase) => {
    const data = workflow(phase);
    expect(Object.keys(data.jobs)).toEqual(["all"]);
    const job = data.jobs.all;
    expect(job.permissions ?? data.permissions).toEqual({
      contents: "read",
      "id-token": "write",
    });
    expect(job.environment).toBeUndefined();
    const steps = job.steps as {
      if?: string;
      uses?: string;
      with?: Record<string, unknown>;
      run?: string;
      env?: Record<string, string>;
    }[];
    expect(
      steps.find((step) => step.uses?.startsWith("actions/checkout@") === true)
        ?.with?.["persist-credentials"],
    ).toBe(false);
    const task = steps.find(
      (step) =>
        step.run?.includes(
          phase === "check" ? "pnpm run check" : "pnpm run github:test",
        ) === true,
    );
    expect(task).toBeDefined();
    expect(
      task?.env?.TURBO_CACHE ?? job.env?.TURBO_CACHE ?? data.env?.TURBO_CACHE,
    ).toBe("local:rw");
    expect(JSON.stringify(data)).not.toMatch(
      /\bsecrets\b|remote:|nscloud-cache-action|actions\/cache@/,
    );
    // Only main jobs push to Cachix, revealing the writer token through OIDC.
    expect(
      steps.find(
        (step) => step.uses?.startsWith("cachix/cachix-action@") === true,
      )?.with?.authToken,
    ).toBe(
      `\${{ github.ref == 'refs/heads/main' && 'replaced-from-vault' || '' }}`,
    );
    expect(
      steps.find(
        (step) => step.run?.includes("cachix authtoken --stdin") === true,
      )?.if,
    ).toBe("github.ref == 'refs/heads/main'");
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

it("builds only by hand on main, with OIDC only in the image push", () => {
  const data = workflow("build");
  expect(data.on).toEqual({ workflow_dispatch: null });
  expect(data.concurrency["cancel-in-progress"]).toBe(false);
  expect(Object.keys(data.jobs)).toEqual(["build", "vcr"]);
  const { build, vcr } = data.jobs;
  expect(build.if.split(/\s*&&\s*/).sort()).toEqual([
    "github.event_name == 'workflow_dispatch'",
    "github.ref == 'refs/heads/main'",
  ]);
  // The job that runs pnpm install never gets an OIDC token.
  expect(build.permissions ?? data.permissions).toEqual({ contents: "read" });
  expect(
    build.steps.some(
      (step: { run?: string }) =>
        step.run?.includes("pnpm run github:build\n") === true,
    ),
  ).toBe(true);
  expect(vcr.needs).toBe("build");
  expect(vcr.permissions).toEqual({ contents: "read", "id-token": "write" });
  expect(JSON.stringify(vcr)).not.toMatch(/pnpm|direnv|actions\/checkout/);
  // Registry-only OIDC; no stored credential, environment or Git write.
  expect(JSON.stringify(data)).not.toMatch(/\bsecrets\.|\bvars\.|environment/);
});
