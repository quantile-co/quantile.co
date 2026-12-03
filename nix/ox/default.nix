{ pkgs, factory }:
let
  lintBase = builtins.fromJSON (builtins.readFile factory.oxlint.configFile);
  formatBase = builtins.fromJSON (builtins.readFile factory.oxfmt.configFile);
  ignored = [
    "**/.next/**"
    "**/dist/**"
    "**/build/**"
    ".pi/skills/**"
    ".semgrep/**"
    ".oxlint/**"
  ];
  message = "Components must remain standalone. Inject app code and sibling components through props in app/.";
  render = name: config: factory.oxfmt.formatFile name (pkgs.writeText name (builtins.toJSON config));
in
{
  lintConfigFile = render ".oxlintrc.json" (
    lintBase
    // {
      plugins = lintBase.plugins ++ [
        "import"
        "nextjs"
        "node"
      ];
      ignorePatterns = (lintBase.ignorePatterns or [ ]) ++ ignored;
      rules = (lintBase.rules or { }) // {
        "import/no-cycle" = "error";
        "node/no-process-env" = "error";
        "nextjs/no-img-element" = "error";
        "no-template-curly-in-string" = "error";
      };
      settings = (lintBase.settings or { }) // {
        next.rootDir = "apps/web/";
      };
      overrides = lintBase.overrides ++ [
        {
          files = [
            "apps/web/src/app/**/page.tsx"
            "apps/web/src/app/**/layout.tsx"
            "apps/web/src/components/FathomAnalytics/FathomAnalytics.tsx"
            "apps/*/cli.ts"
            "**/*.test.{ts,tsx}"
            "**/test.ts"
            "**/*.config.{ts,js,mjs,cjs,mts,cts}"
          ];
          rules."node/no-process-env" = "off";
        }
        {
          files = [ "apps/web/src/components/**/*.{ts,tsx}" ];
          rules."no-restricted-imports" = [
            "error"
            {
              paths = [
                {
                  name = "..";
                  inherit message;
                }
              ];
              patterns = [
                {
                  group = [
                    "../**"
                    "@/**"
                  ];
                  inherit message;
                }
              ];
            }
          ];
        }
        {
          # GitHub expressions in these tests are literal workflow source.
          files = [ "apps/github/workflows.test.ts" ];
          rules."no-template-curly-in-string" = "off";
        }
        {
          # The browser test runner runs in Vite, not Next.js.
          files = [ "packages/testing/next-image.tsx" ];
          rules."nextjs/no-img-element" = "off";
        }
      ];
    }
  );
  formatConfigFile = render ".oxfmtrc.json" (
    formatBase
    // {
      # Extend Factory's source allowlist to the site's existing formatter scope.
      ignorePatterns = (formatBase.ignorePatterns or [ ]) ++ [ "!*.{css,graphql,gql,html}" ] ++ ignored;
    }
  );
}
