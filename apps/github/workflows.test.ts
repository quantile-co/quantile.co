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

it("releases only main, and only after tests and the worker image succeed", () => {
  const data = workflow("release");
  expect(data.on).toEqual({ push: { branches: ["main"] } });
  expect(data.concurrency["cancel-in-progress"]).toBe(true);
  expect(data.jobs.worker.needs).toBe("test");
  expect(data.jobs.production.needs).toBe("worker");
  expect(
    Object.fromEntries(
      Object.entries(data.jobs).map(([name, job]) => [
        name,
        (job as { permissions?: Record<string, string> }).permissions ??
          data.permissions,
      ]),
    ),
  ).toEqual({
    test: { contents: "read" },
    worker: { contents: "read", "id-token": "write" },
    production: { contents: "write" },
  });
  // Registry-only OIDC and the job token; no stored credential or environment.
  expect(JSON.stringify(data)).not.toMatch(/\bsecrets\.|\bvars\.|environment/);
});

it("limits publication permissions to the Build application job", () => {
  const data = workflow("build");
  expect(
    Object.fromEntries(
      Object.entries(data.jobs).map(([name, job]) => [
        name,
        (job as { permissions?: Record<string, string> }).permissions ??
          data.permissions,
      ]),
    ),
  ).toEqual({
    application: { contents: "write", actions: "read" },
  });
});
