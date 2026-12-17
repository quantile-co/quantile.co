{ pkgs, factory }:
{
  configFile = factory.oxfmt.formatFile "knip.json" (
    pkgs.writeText "knip.json" (
      builtins.toJSON {
        "$schema" = "https://unpkg.com/knip@6/schema.json";
        workspaces = {
          "packages/brand" = {
            # The executable bin uses tsx through its shebang.
            ignoreDependencies = [ "tsx" ];
          };
          "." = {
            # Vercel loads this configuration at build time.
            entry = [ "vercel.ts" ];
            # Semgrep runs these fixtures outside the TypeScript module graph,
            # and Amp loads Factory's generated plugin.
            ignore = [
              ".semgrep/tests/**"
              ".amp/plugins/factory.js"
            ];
            # The repository CLI runs Oxlint, its type-aware linter and Oxfmt.
            ignoreDependencies = [
              "oxfmt"
              "oxlint"
              "oxlint-tsgolint"
            ];
          };
        };
      }
    )
  );
}
