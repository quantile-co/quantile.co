import { type ExecFileException, execFile } from "node:child_process";
import { appendFile, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { CommandFailure } from "@quantile-co/factory-github";
import { object } from "./release.ts";

const registry = "vcr.vercel.com";
const vercelApi = "https://api.vercel.com";
// Vercel's built-in Container Registry app; its OIDC policy grants registry access only.
const vcrClientId = "cl_inrfNy8noLlhRrGbPEm0z47woXNcJVZ0";
const repository = "quantile-co/quantile.co";
const branch = "production";
const slug = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/;

function settings(env: NodeJS.ProcessEnv) {
  const required = (name: string) => {
    const value = env[name];
    if (value === undefined || value === "") throw new Error(`Missing ${name}`);
    return value;
  };
  const sha = required("GITHUB_SHA");
  const team = required("VERCEL_TEAM_SLUG");
  const project = required("VERCEL_PROJECT");
  if (
    required("GITHUB_REPOSITORY") !== repository ||
    !/^[0-9a-f]{40}$/.test(sha) ||
    !slug.test(team) ||
    !slug.test(project)
  )
    throw new Error("Invalid release identity");
  return { required, sha, image: `${registry}/${team}/${project}/worker` };
}

function runner(env: NodeJS.ProcessEnv, signal: AbortSignal) {
  return async (command: string, args: string[], input?: string) => {
    signal.throwIfAborted();
    try {
      const pending = promisify(execFile)(command, args, {
        env,
        signal,
        encoding: "utf8",
        maxBuffer: 20_000_000,
      });
      pending.child.stdin?.end(input);
      return (await pending).stdout.trim();
    } catch (error) {
      signal.throwIfAborted();
      const failure = error as ExecFileException & { stderr?: string };
      if (failure.stderr !== undefined && failure.stderr !== "")
        console.error(failure.stderr.trim());
      throw new CommandFailure(
        typeof failure.code === "number" ? failure.code : 1,
        `${command} ${args[0]} failed`,
      );
    }
  };
}

// Build the Nix worker image, push it with a registry-only token and report
// the digest it was stored under.
export async function publishWorker(
  env: NodeJS.ProcessEnv,
  signal: AbortSignal,
) {
  const { required, sha, image } = settings(env);
  const team = required("VERCEL_TEAM_ID");
  if (!/^team_[A-Za-z0-9]+$/.test(team))
    throw new Error("Invalid Vercel team ID");
  const output = required("GITHUB_OUTPUT");
  const oidcUrl = required("ACTIONS_ID_TOKEN_REQUEST_URL");
  const oidcToken = required("ACTIONS_ID_TOKEN_REQUEST_TOKEN");
  // Neither Nix nor skopeo needs the ability to mint GitHub identity tokens.
  const {
    ACTIONS_ID_TOKEN_REQUEST_URL: _url,
    ACTIONS_ID_TOKEN_REQUEST_TOKEN: _token,
    ...childEnv
  } = env;
  const run = runner(childEnv, signal);
  const archive = await run("nix", [
    "build",
    ".#worker-image",
    "--no-link",
    "--print-out-paths",
  ]);
  if (!/^\/nix\/store\/\S+$/.test(archive))
    throw new Error("Expected one Nix image output");

  const identity = object(
    await (
      await fetch(oidcUrl, {
        headers: { authorization: `bearer ${oidcToken}` },
        signal,
      })
    )
      .json()
      .catch(() => undefined),
  ).value;
  if (typeof identity !== "string")
    throw new Error("GitHub OIDC token unavailable");
  const exchange = await fetch(`${vercelApi}/login/oauth/token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      client_id: vcrClientId,
      subject_token_type: "urn:ietf:params:oauth:token-type:id_token",
      requested_token_type: "urn:ietf:params:oauth:token-type:access_token",
      team_id_or_slug: team,
      subject_token: identity,
    }),
    signal,
  });
  const token = object(
    await exchange.json().catch(() => undefined),
  ).access_token;
  if (!exchange.ok || typeof token !== "string" || token === "")
    throw new Error(
      `Vercel registry token exchange failed (HTTP ${exchange.status}); check the team's VCR OIDC policy`,
    );

  const directory = await mkdtemp(join(required("RUNNER_TEMP"), "vcr-"));
  const authfile = join(directory, "auth.json");
  const digestfile = join(directory, "digest");
  // The source is this job's own Nix output, so no signature policy applies.
  const policy = join(directory, "policy.json");
  await writeFile(
    policy,
    JSON.stringify({ default: [{ type: "insecureAcceptAnything" }] }),
  );
  try {
    await run(
      "skopeo",
      [
        "login",
        "--authfile",
        authfile,
        "--username",
        team,
        "--password-stdin",
        registry,
      ],
      token,
    );
    await run("skopeo", [
      "--policy",
      policy,
      "copy",
      "--authfile",
      authfile,
      "--digestfile",
      digestfile,
      "--format",
      "oci",
      "--dest-compress-format",
      "zstd",
      `docker-archive:${archive}`,
      `docker://${image}:${sha}`,
    ]);
    const digest = (await readFile(digestfile, "utf8")).trim();
    if (!/^sha256:[0-9a-f]{64}$/.test(digest))
      throw new Error("Invalid published image digest");
    // Confirm the registry serves the image by digest before reporting it.
    await run("skopeo", [
      "inspect",
      "--authfile",
      authfile,
      "--raw",
      `docker://${image}@${digest}`,
    ]);
    await appendFile(output, `digest=${digest}\n`);
  } finally {
    await rm(directory, { recursive: true, force: true });
    await fetch(`${vercelApi}/login/oauth/token/revoke`, {
      method: "POST",
      body: new URLSearchParams({
        client_id: vcrClientId,
        token,
        token_type_hint: "access_token",
      }),
      signal,
    }).catch(() => console.error("Vercel registry token revocation failed."));
  }
}

// Fast-forward `production` to a generated commit: the tested main tree with
// the worker pinned by digest. Vercel stages it; an Owner promotes it.
export async function advanceProduction(
  env: NodeJS.ProcessEnv,
  signal: AbortSignal,
) {
  const { required, sha, image } = settings(env);
  required("GH_TOKEN");
  const digest = required("WORKER_DIGEST");
  if (!/^sha256:[0-9a-f]{64}$/.test(digest))
    throw new Error("Invalid worker digest");
  const summary = required("GITHUB_STEP_SUMMARY");
  const run = runner({ ...env, GH_REPO: repository }, signal);
  const api = async (
    path: string,
    method = "GET",
    body?: unknown,
  ): Promise<unknown> =>
    JSON.parse(
      await run(
        "gh",
        [
          "api",
          "--method",
          method,
          `repos/${repository}/${path}`,
          ...(body === undefined ? [] : ["--input", "-"]),
        ],
        body === undefined ? undefined : JSON.stringify(body),
      ),
    );
  const note = (message: string) => appendFile(summary, `${message}\n`);

  // A newer main revision has its own run; never release a superseded one.
  if (object(object(await api("git/ref/heads/main")).object).sha !== sha)
    return note(`Skipped: \`main\` no longer points to \`${sha}\`.`);
  const refs = await api(`git/matching-refs/heads/${branch}`);
  if (!Array.isArray(refs)) throw new Error("Malformed ref listing");
  const head = object(
    object(refs.find((ref) => object(ref).ref === `refs/heads/${branch}`))
      .object,
  ).sha;
  if (head !== undefined) {
    const message = String(object(await api(`git/commits/${head}`)).message);
    const previous = /^Source-Commit: ([0-9a-f]{40})$/m.exec(message)?.[1];
    if (previous === undefined)
      throw new Error(`The ${branch} head is not a release commit`);
    const status = object(await api(`compare/${previous}...${sha}`)).status;
    if (status === "identical")
      return note(`Skipped: \`${branch}\` already releases \`${sha}\`.`);
    if (status !== "ahead")
      throw new Error(`Refusing to move ${branch} off main's history`);
  }

  const source = object(object(await api(`git/commits/${sha}`)).tree).sha;
  const root = object(await api(`git/trees/${source}`)).tree;
  if (!Array.isArray(root)) throw new Error("Malformed source tree");
  const entries: unknown[] = [
    {
      path: "worker/Containerfile",
      mode: "100644",
      type: "blob",
      content: `# Generated by Release from main ${sha}.\nFROM ${image}@${digest}\nUSER 65534:65534\n`,
    },
  ];
  // GITHUB_TOKEN cannot change workflow files, and `production` runs none.
  const github = object(root.find((entry) => object(entry).path === ".github"));
  if (typeof github.sha === "string") {
    const kept = object(await api(`git/trees/${github.sha}`)).tree;
    if (!Array.isArray(kept)) throw new Error("Malformed .github tree");
    const rest = kept
      .map(object)
      .filter((entry) => entry.path !== "workflows")
      .map(({ path, mode, type, sha }) => ({ path, mode, type, sha }));
    entries.push({
      path: ".github",
      mode: "040000",
      type: "tree",
      sha: rest.length
        ? object(await api("git/trees", "POST", { tree: rest })).sha
        : null,
    });
  }
  const tree = object(
    await api("git/trees", "POST", { base_tree: source, tree: entries }),
  ).sha;
  const commit = object(
    await api("git/commits", "POST", {
      message: `release: main ${sha.slice(0, 7)}\n\nSource-Commit: ${sha}\nWorker-Image: ${image}@${digest}\n`,
      tree,
      parents: head === undefined ? [] : [head],
    }),
  );
  if (typeof commit.sha !== "string" || !/^[0-9a-f]{40}$/.test(commit.sha))
    throw new Error("Invalid release commit");
  // A non-forced update fails if anything else moved the branch meanwhile.
  if (head === undefined)
    await api("git/refs", "POST", {
      ref: `refs/heads/${branch}`,
      sha: commit.sha,
    });
  else
    await api(`git/refs/heads/${branch}`, "PATCH", {
      sha: commit.sha,
      force: false,
    });
  await note(
    `Advanced \`${branch}\` to \`${commit.sha}\` (signed: ${object(commit.verification).verified === true}) from main \`${sha}\` with worker \`${image}@${digest}\`. A Vercel Owner promotes the staged deployment.`,
  );
}
