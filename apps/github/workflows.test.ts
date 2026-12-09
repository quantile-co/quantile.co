// biome-ignore-all lint/suspicious/noTemplateCurlyInString: GitHub expressions are literal workflow source.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { parse } from "yaml";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function workflow(phase: string) {
  return parse(read(`.github/workflows/${phase}.yaml`));
}

it("keeps infrastructure dispatch on protected main", () => {
  for (const phase of ["plan", "apply"]) {
    const data = workflow(phase);
    expect(data.concurrency).toEqual({
      group: "site-production",
      "cancel-in-progress": false,
    });
    const job = data.jobs.infrastructure;
    expect(Object.keys(data.on)).toEqual(["workflow_dispatch"]);
    expect(job.if.split(/\s*&&\s*/).sort()).toEqual([
      "github.event_name == 'workflow_dispatch'",
      "github.ref == 'refs/heads/main'",
      "inputs.tf_layer == 'infrastructure'",
    ]);
    expect(job.environment).toBe("prod");
  }
});

it.each(["check", "test"])(
  "keeps public %s read-only with job-local caches",
  (phase) => {
    const data = workflow(phase);
    expect(Object.keys(data.jobs)).toEqual(["all"]);
    const job = data.jobs.all;
    expect(job.permissions ?? data.permissions).toEqual({ contents: "read" });
    expect(job.environment).toBeUndefined();
    const steps = job.steps as {
      uses?: string;
      with?: Record<string, unknown>;
      run?: string;
      env?: Record<string, string>;
    }[];
    expect(
      steps.find((step) => step.uses?.startsWith("actions/checkout@"))?.with?.[
        "persist-credentials"
      ],
    ).toBe(false);
    const task = steps.find((step) =>
      step.run?.includes(
        phase === "check" ? "pnpm run check" : "pnpm run github:test",
      ),
    );
    expect(task).toBeDefined();
    expect(
      task?.env?.TURBO_CACHE ?? job.env?.TURBO_CACHE ?? data.env?.TURBO_CACHE,
    ).toBe("local:rw");
    expect(JSON.stringify(data)).not.toMatch(
      /\bsecrets\b|remote:|nscloud-cache-action|actions\/cache@/,
    );
    // Namespace egress injects the Cachix writer token; none is stored here.
    expect(
      steps.find((step) => step.uses?.startsWith("cachix/cachix-action@"))?.with
        ?.authToken,
    ).toBe("injected-by-namespace-egress");
    if (phase === "check") {
      expect(Object.keys(data.on).sort()).toEqual([
        "pull_request",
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
