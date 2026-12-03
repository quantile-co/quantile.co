import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
it("refuses non-orbs and isolates Nix evaluation from runtime ingestion credentials", () => {
  const temporary = mkdtempSync(join(tmpdir(), "site-orb-hooks-"));
  const log = join(temporary, "calls");
  try {
    for (const tool of ["nix", "pnpm"]) {
      const path = join(temporary, tool);
      writeFileSync(
        path,
        `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({
  tool: ${JSON.stringify(tool)}, args, cwd: process.cwd(),
  endpoint: !!process.env.QUANTILE_OTLP_ENDPOINT,
  docker: !!process.env.QUANTILE_OTELCOL_DOCKER_STATS,
  config: process.env.NIX_CONFIG,
  shell: process.env.SHELL_READY,
}) + "\\n");
if (${JSON.stringify(tool)} === "nix") {
  if (args[0] === "store") console.log('{"trusted":true}');
  if (args[0] === "print-dev-env") console.log("export SHELL_READY=1");
  if (args[0] === "develop") {
    const command = args.indexOf("--command") + 1;
    const child = require("node:child_process").spawnSync(args[command], args.slice(command + 1), { stdio: "inherit" });
    if (child.error) throw child.error;
    process.exit(child.status ?? 1);
  }
}
if (${JSON.stringify(tool)} === "pnpm" && args.join(" ") === process.env.FAIL_COMMAND) process.exit(17);
`,
      );
      chmodSync(path, 0o755);
    }
    const bootstrap = spawnSync(
      "bash",
      [
        "-c",
        'strict_env() { set -eu; }; source_env_if_exists() { :; }; use() { printf %s "$NIX_CONFIG"; }; source "$1"',
        "fixture",
        join(root, ".envrc"),
      ],
      { encoding: "utf8", env: { PATH: `${temporary}:${process.env.PATH}` } },
    );
    expect(bootstrap.status, bootstrap.stderr).toBe(0);
    for (const phase of ["setup", "resume"]) {
      const invoke = (orb: string, failCommand = "") =>
        spawnSync("bash", [join(root, ".agents", phase)], {
          encoding: "utf8",
          env: {
            PATH: `${temporary}:${process.env.PATH}`,
            HOME: temporary,
            AMP_ORB: orb,
            FAIL_COMMAND: failCommand,
            QUANTILE_OTLP_ENDPOINT: "https://ingest.example.invalid",
            QUANTILE_OTELCOL_DOCKER_STATS: "1",
          },
        });
      writeFileSync(log, "");
      expect(invoke("0").status).toBe(1);
      expect(readFileSync(log, "utf8")).toBe("");
      const result = invoke("1");
      expect(result.status, result.stderr).toBe(0);
      const calls = readFileSync(log, "utf8")
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line));
      const nix = calls.filter((call) => call.tool === "nix");
      expect(
        nix.every((call) => call.endpoint === false && call.docker === false),
      ).toBe(true);
      expect(nix.at(-1).config).toBe(bootstrap.stdout);
      const tasks = calls.filter((call) => call.tool === "pnpm");
      if (phase === "resume") {
        expect(
          tasks.find(
            (call) => call.args[0] === "amp" && call.args[1] === "resume",
          ),
        ).toMatchObject({
          tool: "pnpm",
          args: ["amp", "resume", "--directory", root.replace(/\/$/, "")],
          endpoint: true,
          docker: true,
          shell: "1",
        });
      } else {
        const commands = tasks.map((call) => call.args.join(" "));
        for (const required of [
          "install --frozen-lockfile",
          "run skills:sync",
          "amp setup",
        ])
          expect(commands).toContain(required);
        expect(
          tasks.every(
            (call) => call.endpoint === false && call.docker === false,
          ),
        ).toBe(true);
        for (const [failure, forbidden] of [
          ["install --frozen-lockfile", ["run skills:sync", "amp setup"]],
          ["run skills:sync", ["amp setup"]],
        ] as const) {
          writeFileSync(log, "");
          const failed = invoke("1", failure);
          expect(failed.status, failed.stderr).toBe(17);
          const attempted = readFileSync(log, "utf8")
            .trim()
            .split("\n")
            .map((line) => JSON.parse(line).args.join(" "));
          for (const later of forbidden) expect(attempted).not.toContain(later);
        }
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
