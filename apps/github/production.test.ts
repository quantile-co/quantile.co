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
import { afterEach, beforeEach, expect, it } from "vitest";

// A fake `gh` that serves the GitHub Git Data API from a local repository.
const gh = `#!/usr/bin/env node
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const env = { ...process.env, GIT_DIR: process.env.MOCK_REPO };
const git = (args, input) =>
  execFileSync("git", args, { env, input, encoding: "utf8" }).trim();
const args = process.argv.slice(2);
const method = args[args.indexOf("--method") + 1];
const path = args.find((arg) => arg.startsWith("repos/")).split("/").slice(3).join("/");
const body = args.includes("--input") ? JSON.parse(fs.readFileSync(0, "utf8")) : undefined;
fs.appendFileSync(process.env.MOCK_CALLS, method + " " + path + "\\n");
const out = (value) => console.log(JSON.stringify(value));
const ref = (name) => { try { return git(["rev-parse", "--verify", "-q", name]); } catch { return undefined; } };
const tree = (sha) => git(["ls-tree", sha]).split("\\n").filter(Boolean).map((line) => {
  const [meta, path] = line.split("\\t");
  const [mode, type, sha] = meta.split(" ");
  return { path, mode, type, sha };
});
let match;
if (path === "git/ref/heads/main") out({ object: { sha: ref("refs/heads/main") } });
else if ((match = /^git\\/matching-refs\\/heads\\/(.+)$/.exec(path))) {
  const sha = ref("refs/heads/" + match[1]);
  out(sha ? [{ ref: "refs/heads/" + match[1], object: { sha } }] : []);
} else if (method === "GET" && (match = /^git\\/commits\\/(\\w+)$/.exec(path)))
  out({ message: git(["log", "-1", "--format=%B", match[1]]) + "\\n", tree: { sha: git(["rev-parse", match[1] + "^{tree}"]) } });
else if ((match = /^compare\\/(\\w+)\\.\\.\\.(\\w+)$/.exec(path))) {
  const [, base, head] = match;
  const ancestor = (a, b) => { try { git(["merge-base", "--is-ancestor", a, b]); return true; } catch { return false; } };
  out({ status: base === head ? "identical" : ancestor(base, head) ? "ahead" : ancestor(head, base) ? "behind" : "diverged" });
} else if (method === "GET" && (match = /^git\\/trees\\/(\\w+)$/.exec(path))) out({ tree: tree(match[1]) });
else if (method === "POST" && path === "git/trees") {
  if (!body.base_tree) {
    out({ sha: git(["mktree"], body.tree.map((e) => e.mode + " " + e.type + " " + e.sha + "\\t" + e.path + "\\n").join("")) });
  } else {
    const index = { ...env, GIT_INDEX_FILE: process.env.MOCK_REPO + "/mock-index" };
    const run = (a, input) => execFileSync("git", a, { env: index, input, encoding: "utf8" }).trim();
    run(["read-tree", body.base_tree]);
    for (const entry of body.tree) {
      run(["rm", "--cached", "-r", "-q", "--ignore-unmatch", entry.path]);
      if (entry.content !== undefined)
        run(["update-index", "--add", "--cacheinfo", entry.mode + "," + run(["hash-object", "-w", "--stdin"], entry.content) + "," + entry.path]);
      else if (entry.sha) run(["read-tree", "--prefix=" + entry.path + "/", entry.sha]);
    }
    out({ sha: run(["write-tree"]) });
  }
} else if (method === "POST" && path === "git/commits") {
  const parents = body.parents.flatMap((sha) => ["-p", sha]);
  out({ sha: git(["-c", "user.name=bot", "-c", "user.email=bot@example.invalid", "commit-tree", body.tree, ...parents], body.message), verification: { verified: true } });
} else if (method === "POST" && path === "git/refs") {
  if (ref(body.ref)) process.exit(42);
  git(["update-ref", body.ref, body.sha]); out({});
} else if (method === "PATCH" && (match = /^git\\/refs\\/(.+)$/.exec(path))) {
  const old = ref("refs/" + match[1]);
  try { git(["merge-base", "--is-ancestor", old, body.sha]); } catch { process.exit(43); }
  git(["update-ref", "refs/" + match[1], body.sha, old]); out({});
} else { console.error("Unexpected API call", method, path); process.exit(93); }
`;

let work: string;
let repo: string;
const digest = `sha256:${"a".repeat(64)}`;
const image = "vcr.vercel.com/quantile/quantile-co/worker";

const git = (...args: string[]) => {
  const result = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
  if (result.error) throw result.error;
  expect(result.status, result.stderr).toBe(0);
  return result.stdout.trim();
};
const commit = (files: Record<string, string>) => {
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(join(repo, name, ".."), { recursive: true });
    writeFileSync(join(repo, name), content);
  }
  git("add", ".");
  git(
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=fixture@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "source",
  );
  return git("rev-parse", "HEAD");
};
const release = (sha: string, extra: Record<string, string> = {}) => {
  const calls = join(work, "calls");
  writeFileSync(calls, "");
  writeFileSync(join(work, "summary"), "");
  const result = spawnSync(
    process.execPath,
    [
      "--import",
      import.meta.resolve("tsx"),
      fileURLToPath(new URL("./cli.ts", import.meta.url)),
      "production",
    ],
    {
      env: {
        ...process.env,
        PATH: `${join(work, "bin")}:${process.env.PATH}`,
        GH_TOKEN: "job-token",
        GITHUB_REPOSITORY: "quantile-co/quantile.co",
        GITHUB_SHA: sha,
        GITHUB_STEP_SUMMARY: join(work, "summary"),
        VERCEL_TEAM_SLUG: "quantile",
        VERCEL_PROJECT: "quantile-co",
        WORKER_DIGEST: digest,
        MOCK_REPO: join(repo, ".git"),
        MOCK_CALLS: calls,
        ...extra,
      },
      encoding: "utf8",
      timeout: 30_000,
    },
  );
  if (result.error) throw result.error;
  return {
    ...result,
    calls: readFileSync(calls, "utf8"),
    summary: readFileSync(join(work, "summary"), "utf8"),
  };
};
const production = () =>
  spawnSync("git", ["rev-parse", "--verify", "-q", "refs/heads/production"], {
    cwd: repo,
    encoding: "utf8",
  }).stdout.trim();

beforeEach(() => {
  work = mkdtempSync(join(tmpdir(), "production-"));
  repo = join(work, "repo");
  mkdirSync(join(work, "bin"));
  writeFileSync(join(work, "bin/gh"), gh, { mode: 0o755 });
  mkdirSync(repo);
  git("init", "-q", "-b", "main");
});
afterEach(() => rmSync(work, { recursive: true, force: true }));

it("releases the tested main tree with only the worker pin and workflows changed", () => {
  const first = commit({
    "apps/web/page.tsx": "page v1\n",
    "worker/Containerfile": "FROM worker:unreleased\n",
    ".github/workflows/check.yaml": "name: Check\n",
    ".github/dependabot.yml": "version: 2\n",
  });
  const created = release(first);
  expect(created.status, created.stderr).toBe(0);
  const head = production();
  expect(git("rev-list", "--parents", "-n", "1", head)).toBe(head);
  expect(git("log", "-1", "--format=%B", head)).toContain(
    `Source-Commit: ${first}`,
  );
  expect(git("show", `${head}:worker/Containerfile`)).toContain(
    `FROM ${image}@${digest}\n`,
  );
  expect(git("diff", "--name-status", first, head).split("\n").sort()).toEqual([
    "D\t.github/workflows/check.yaml",
    "M\tworker/Containerfile",
  ]);

  // Rerunning the same main revision changes nothing.
  const again = release(first);
  expect(again.status, again.stderr).toBe(0);
  expect(again.summary).toContain("already releases");
  expect(production()).toBe(head);

  // The next main revision fast-forwards production from its last release.
  const second = commit({ "apps/web/page.tsx": "page v2\n" });
  const advanced = release(second);
  expect(advanced.status, advanced.stderr).toBe(0);
  expect(git("rev-parse", `${production()}^`)).toBe(head);
  expect(git("show", `${production()}:apps/web/page.tsx`)).toBe("page v2");
  expect(advanced.calls).toMatch(/^PATCH git\/refs\/heads\/production$/m);
});

it("never moves production for a superseded, rewound or foreign revision", () => {
  const first = commit({ "apps/web/page.tsx": "page v1\n" });
  expect(release(first).status).toBe(0);
  const head = production();
  const second = commit({ "apps/web/page.tsx": "page v2\n" });

  // main moved on while the older run was still in flight.
  const stale = release(first);
  expect(stale.status, stale.stderr).toBe(0);
  expect(stale.summary).toContain("no longer points");
  expect(stale.calls).not.toMatch(/^(POST|PATCH) /m);

  // main was reset behind what production already released.
  git("reset", "-q", "--hard", first);
  git("update-ref", "refs/heads/production", head);
  const third = commit({ "apps/web/page.tsx": "page v3\n" });
  expect(release(third).status).toBe(0);
  const released = production();
  git("reset", "-q", "--hard", first);
  const rewound = release(first);
  expect(rewound.status).not.toBe(0);
  expect(rewound.stderr).toContain("off main's history");
  expect(production()).toBe(released);

  // Someone pushed a hand-made commit to production.
  git("update-ref", "refs/heads/production", second);
  git("reset", "-q", "--hard", third);
  const foreign = release(third);
  expect(foreign.status).not.toBe(0);
  expect(foreign.stderr).toContain("not a release commit");
  expect(production()).toBe(second);

  const unpinned = release(third, { WORKER_DIGEST: "latest" });
  expect(unpinned.status).not.toBe(0);
  expect(unpinned.calls).toBe("");
});
