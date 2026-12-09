import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

test("Build keeps the OIDC request token away from Nix", () => {
  const root = mkdtempSync(join(tmpdir(), "site-build-"));
  try {
    const sha = "b".repeat(40);
    mkdirSync(join(root, "bin"));
    // Nix records what it receives and stops the run before any registry call.
    writeFileSync(
      join(root, "bin/nix"),
      `#!/bin/sh\nenv > "${join(root, "nix-env")}"\nexit 9\n`,
      { mode: 0o755 },
    );
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        "tsx",
        fileURLToPath(new URL("./cli.ts", import.meta.url)),
        "build",
      ],
      {
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${join(root, "bin")}:${process.env.PATH}`,
          ACTIONS_ID_TOKEN_REQUEST_URL: "https://oidc.invalid/token",
          ACTIONS_ID_TOKEN_REQUEST_TOKEN: "oidc-request",
          GITHUB_SHA: sha,
          GITHUB_STEP_SUMMARY: join(root, "summary"),
          RUNNER_TEMP: root,
          VERCEL_TEAM_ID: "team_quantile",
          VERCEL_TEAM_SLUG: "quantile-co",
          VERCEL_PROJECT: "quantile-co",
        },
      },
    );
    assert.equal(result.status, 9, result.stderr);
    const env = readFileSync(join(root, "nix-env"), "utf8");
    assert.doesNotMatch(env, /oidc-request|oidc\.invalid/);
    assert.match(env, /^GITHUB_SHA=b{40}$/m);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
