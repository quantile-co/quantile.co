{ pkgs, factory }:
{
  configFile = factory.oxfmt.formatFile "knip.json" (
    pkgs.writeText "knip.json" (
      builtins.toJSON {
        "$schema" = "https://unpkg.com/knip@6/schema.json";
        workspaces = {
          "." = {
            # Vercel loads this configuration at build time.
            entry = [ "vercel.ts" ];
            # Semgrep runs these fixtures outside the TypeScript module graph,
            # and Amp loads Factory's generated plugin.
            ignore = [
              ".semgrep/tests/**"
              ".amp/plugins/factory.ts"
            ];
            # The repository CLI runs Oxlint, its type-aware linter and Oxfmt.
            # Amp loads the plugin package, and skills sync copies Shared's skill.
            ignoreDependencies = [
              "@quantile-co/factory-amp"
              "@quantile-co/factory-shared"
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
