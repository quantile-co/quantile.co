// biome-ignore-all lint/suspicious/noTemplateCurlyInString: GitHub expressions are literal workflow source.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function workflow(phase: string) {
  return JSON.parse(
    // BaseLoader leaves Actions keys such as "on" and scalar values as text.
    execFileSync(
      "python3",
      [
        "-c",
        "import json,sys,yaml; json.dump(yaml.load(sys.stdin, Loader=yaml.BaseLoader), sys.stdout)",
      ],
      {
        input: read(`.github/workflows/${phase}.yaml`),
        encoding: "utf8",
      },
    ),
  );
}

it("provisions the repository bank with ephemeral credentials only in protected Plan/Apply", () => {
  const variable = read("tf/variables.tf").match(
    /variable "hindsight_api_token" \{([\s\S]*?)\n\}/,
  )?.[1];
  expect(variable).toBeDefined();
  expect(variable).toMatch(/sensitive\s*=\s*true/);
  expect(variable).toMatch(/ephemeral\s*=\s*true/);
  expect(variable).not.toMatch(/default\s*=/);
  expect(read("tf/providers.tf")).toMatch(
    /alias\s*=\s*"hindsight"\s+base_url\s*=\s*"https:\/\/api\.hindsight\.vectorize\.io"\s+security\s*=\s*\{\s*http\s*=\s*\{\s*token\s*=\s*\{\s*token\s*=\s*var\.hindsight_api_token/,
  );
  const main = read("tf/main.tf");
  expect(main).toMatch(/restful\s*=\s*restful\.hindsight/);
  expect(main).toMatch(/bank_id\s*=\s*"quantile-co--quantile-co"/);
  expect(main).toMatch(/name\s*=\s*"quantile-co\/quantile\.co"/);
  for (const phase of ["plan", "apply"]) {
    const data = workflow(phase);
    expect(data.concurrency).toEqual({
      group: "site-production",
      "cancel-in-progress": "false",
    });
    expect(data.env?.HINDSIGHT_API_TOKEN).toBeUndefined();
    const job = data.jobs.infrastructure;
    expect(Object.keys(data.on)).toEqual(["workflow_dispatch"]);
    expect(job.if.split(/\s*&&\s*/).sort()).toEqual([
      "github.event_name == 'workflow_dispatch'",
      "github.ref == 'refs/heads/main'",
      "inputs.tf_layer == 'infrastructure'",
    ]);
    expect(job.environment).toBe("prod");
    expect(job.env?.HINDSIGHT_API_TOKEN).toBeUndefined();
    const exposed = job.steps.filter(
      (step: { env?: Record<string, string> }) =>
        step.env?.HINDSIGHT_API_TOKEN !== undefined,
    );
    expect(exposed).toHaveLength(1);
    expect(exposed[0].env.HINDSIGHT_API_TOKEN).toBe(
      "${{ secrets.HINDSIGHT_API_TOKEN }}",
    );
    expect(exposed[0].run).toContain(`pnpm run github:${phase}`);
    for (const [name, other] of Object.entries(data.jobs)) {
      if (name !== "infrastructure")
        expect(JSON.stringify(other)).not.toContain("HINDSIGHT_API_TOKEN");
    }
  }
  for (const phase of ["check", "test", "build"])
    expect(JSON.stringify(workflow(phase))).not.toContain(
      "HINDSIGHT_API_TOKEN",
    );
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
    ).toBe("false");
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
      /\bsecrets\b|remote:|nscloud-cache-action|actions\/cache@|cachix\/cachix-action@/,
    );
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
    "reject-ref": {},
  });
});
