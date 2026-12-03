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
            # Semgrep runs these fixtures outside the TypeScript module graph.
            ignore = [ ".semgrep/tests/**" ];
            ignoreDependencies = [
              "@quantile-co/factory-pi"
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
