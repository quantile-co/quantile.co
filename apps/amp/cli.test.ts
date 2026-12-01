import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";

vi.mock("@quantile-co/factory-amp", () => ({
  setup: vi.fn(),
  resume: vi.fn(),
  connect: vi.fn(),
  list: vi.fn(),
}));

import { connect, resume, setup } from "@quantile-co/factory-amp";
import { cli } from "./cli";

it("upgrades the installed plugin without replacing consumer-owned plugins", async () => {
  const temporary = mkdtempSync(join(tmpdir(), "site-amp-"));
  vi.stubEnv("XDG_CONFIG_HOME", temporary);
  try {
    const directory = join(temporary, "amp/plugins");
    mkdirSync(directory, { recursive: true });
    for (const name of [
      "factory-orb-awake.js",
      "factory-observability.js",
      "unrelated.js",
    ])
      writeFileSync(join(directory, name), "unrelated");
    await cli.parseAsync(["setup"], { from: "user" });
    expect(setup).toHaveBeenCalledOnce();
    const plugin = join(directory, "quantile-co-factory-amp.js");
    expect(readFileSync(plugin, "utf8")).toBe(
      readFileSync(
        new URL(import.meta.resolve("@quantile-co/factory-amp/plugin")),
        "utf8",
      ),
    );
    expect(statSync(plugin).mode & 0o777).toBe(0o644);
    expect(existsSync(join(directory, "factory-orb-awake.js"))).toBe(false);
    expect(existsSync(join(directory, "factory-observability.js"))).toBe(false);
    expect(readFileSync(join(directory, "unrelated.js"), "utf8")).toBe(
      "unrelated",
    );
  } finally {
    vi.unstubAllEnvs();
    rmSync(temporary, { recursive: true, force: true });
  }
});

it("delegates connect and resume with the public repository identity", async () => {
  await cli.parseAsync(
    ["resume", "--directory", "/disposable/repo", "--thread", "test-thread"],
    { from: "user" },
  );
  expect(resume).toHaveBeenCalledWith(
    { repository: "quantile-co/quantile.co", thread: "test-thread" },
    "/disposable/repo",
  );
  await cli.parseAsync(
    ["connect", "--thread", "test-thread", "--title", "Manual test"],
    { from: "user" },
  );
  expect(connect).toHaveBeenCalledWith({
    repository: "quantile-co/quantile.co",
    thread: "test-thread",
    title: "Manual test",
  });
});
