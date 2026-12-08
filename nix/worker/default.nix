{ pkgs }:
let
  # The site has no background jobs yet. Stay running so Vercel keeps the
  # instance alive, and exit cleanly when a rollout sends SIGTERM.
  worker = pkgs.writeText "worker.mjs" ''
    const idle = setInterval(() => {}, 2 ** 31 - 1);
    process.once("SIGTERM", () => clearInterval(idle));
    console.log("Worker started; no jobs are configured.");
  '';
in
{
  image = pkgs.dockerTools.buildLayeredImage {
    name = "worker";
    tag = "nix";
    config = {
      Entrypoint = [
        (pkgs.lib.getExe pkgs.nodejs-slim_24)
        "${worker}"
      ];
      User = "65534:65534";
    };
  };
}
