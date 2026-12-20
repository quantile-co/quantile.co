import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "yaml";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function workflow(phase: string) {
  return parse(read(`.github/workflows/${phase}.yaml`));
}

it.each(["check", "test"])(
  "keeps OIDC tokens out of public %s's All job",
  (phase) => {
    const data = workflow(phase);
    expect(Object.keys(data.jobs)).toEqual(["all", "stage"]);
    expect(data.permissions).toEqual({ contents: "read" });
    const job = data.jobs.all;
    expect(job.permissions).toBeUndefined();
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
          phase === "check" ? "pnpm run github:check" : "pnpm run github:test",
        ) === true,
    );
    expect(task).toBeDefined();
    // Without the Namespace Turbo cache, Turbo stays local.
    expect(JSON.stringify(data)).not.toMatch(
      /\bsecrets\b|remote:|nscloud-cache-action|actions\/cache@/,
    );
    // All only reads Cachix; Stage pushes what it built on main.
    expect(
      steps.find(
        (step) => step.uses?.startsWith("cachix/cachix-action@") === true,
      )?.with?.authToken,
    ).toBeUndefined();
    const stage = data.jobs.stage;
    expect(stage.needs).toBe("all");
    expect(stage.if).toBe("github.ref == 'refs/heads/main'");
    expect(stage.permissions).toEqual({
      contents: "read",
      "id-token": "write",
    });
    expect(
      stage.steps.some((step: { uses?: string }) =>
        step.uses?.startsWith("actions/checkout@"),
      ),
    ).toBe(false);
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

it("builds only by hand on main, in one job without stored credentials", () => {
  const data = workflow("build");
  expect(data.on).toEqual({ workflow_dispatch: null });
  expect(data.concurrency["cancel-in-progress"]).toBe(false);
  expect(Object.keys(data.jobs)).toEqual(["build"]);
  const job = data.jobs.build;
  expect(job.if.split(/\s*&&\s*/).sort()).toEqual([
    "github.event_name == 'workflow_dispatch'",
    "github.ref == 'refs/heads/main'",
  ]);
  expect(job.permissions).toEqual({ contents: "read", "id-token": "write" });
  expect(job.steps.at(-1).run).toContain("pnpm run github:build\n");
  // Registry-only OIDC; no stored credential, environment or Git write.
  expect(JSON.stringify(data)).not.toMatch(/\bsecrets\.|\bvars\.|environment/);
});
