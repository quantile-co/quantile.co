{ pkgs, factory }:
let
  base = builtins.fromJSON (builtins.readFile factory.oxlint.configFile);
in
{
  # The site adds React, Next.js and accessibility rules to Factory's config,
  # keeps components standalone, and reads the environment only at entry points.
  configFile = factory.oxfmt.formatFile ".oxlintrc.json" (
    pkgs.writeText ".oxlintrc.json" (
      builtins.toJSON (
        base
        // {
          plugins = base.plugins ++ [
            "import"
            "jsx-a11y"
            "nextjs"
            "node"
            "react"
          ];
          categories = base.categories;
          rules = base.rules // {
            "import/no-cycle" = "error";
            "node/no-process-env" = "error";
            "react/rules-of-hooks" = "error";
          };
          overrides = base.overrides ++ [
            {
              # React's prop types (ReactNode, CSSProperties) are deeply mutable.
              files = [ "**/*.tsx" ];
              rules."typescript/prefer-readonly-parameter-types" = "off";
            }
            {
              files = [
                "apps/web/app/**/page.tsx"
                "apps/web/app/**/layout.tsx"
                "apps/web/components/FathomAnalytics/FathomAnalytics.tsx"
                "apps/*/cli.ts"
                "**/*.test.{ts,tsx}"
                "**/test.ts"
                "**/*.config.{ts,js,mjs,cjs,mts,cts}"
              ];
              rules."node/no-process-env" = "off";
            }
            {
              files = [ "apps/web/components/**/*.{ts,tsx}" ];
              rules."eslint/no-restricted-imports" = [
                "error"
                {
                  patterns = [
                    {
                      group = [
                        ".."
                        "../**"
                        "@/**"
                      ];
                      message = "Components must remain standalone. Inject app code and sibling components through props in app/.";
                    }
                  ];
                }
              ];
            }
          ];
        }
      )
    )
  );
}
