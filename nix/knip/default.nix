{ pkgs, factory }:
{
  configFile = factory.biome.formatFile "knip.json" (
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
            # Semgrep runs these fixtures outside the TypeScript module graph.
            ignore = [ ".semgrep/tests/**" ];
            ignoreDependencies = [ "@biomejs/biome" ];
          };
        };
      }
    )
  );
}
