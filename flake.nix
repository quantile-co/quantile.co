{
  description = "Quantile marketing site";

  inputs = {
    factory.url = "github:quantile-co/factory/2ca55b40f0d6c82e62076a2700bd21b6e814b378";
    nixpkgs.follows = "factory/nixpkgs";
  };

  outputs =
    inputs:
    let
      lib = inputs.nixpkgs.lib;
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];
      project =
        { config, pkgs, ... }:
        let
          factory = config.quantile-co.factory;
          agents = inputs.factory.inputs.llm-agents.packages.${pkgs.stdenv.hostPlatform.system};
          copy = source: {
            inherit source;
            mode = "copy";
          };
          site = import ./nix { inherit pkgs factory; };
        in
        {
          quantile-co.factory = {
            nixcache.publicKey = "quantile-co-nix-1:yta4fRrxneMltwNdE96I8yVACRYREZaP9qarCINA2HU=";
            github.workflows.context = "public";
            flake.packages = {
              direnv = pkgs.direnv;
              github-code-quality = factory.github.codeQuality.package;
              renovate = factory.renovate.package;
            }
            // lib.optionalAttrs (pkgs.stdenv.hostPlatform.system == "x86_64-linux") {
              # Vercel runs daemons on linux/amd64 only.
              worker-image = site.worker.image;
            };
            flake.devShell = {
              shellHook = lib.concatStringsSep "\n" [
                factory.files.shellHook
                ''
                  export NEXT_TELEMETRY_DISABLED=1
                  export PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH="${factory.playwright.withVersion (builtins.fromJSON (builtins.readFile ./apps/web/package.json)).devDependencies.playwright}/bin/chromium-headless-shell"
                ''
              ];
              packages = [
                pkgs.bash
                pkgs.coreutils
                pkgs.diffutils
                pkgs.direnv
                pkgs.git
                pkgs.git-lfs
                pkgs.jq
                pkgs.nix
                pkgs.nodejs_24
                pkgs.pnpm
                pkgs.gh
                pkgs.namespace-cli
                pkgs.skopeo
                pkgs.actionlint
                pkgs.gitleaks
                pkgs.semgrep
                pkgs.shellcheck
                pkgs.shfmt
                pkgs.taplo
                pkgs.trivy
                pkgs.typos
                pkgs.vale
                pkgs.yamllint
                (factory.playwright.withVersion (builtins.fromJSON (builtins.readFile ./apps/web/package.json))
                  .devDependencies.playwright)
                agents.amp
                agents.antigravity-cli
                agents.hunk
                factory.langfuse.package
                factory.amp.nixcache.package
                factory.prek.package
                factory.prek.tools.package
                factory.prek.check.package
                factory.nixfmt.check.package
                factory.deadnix.check.package
                factory.statix.check.package
                factory.editorconfig.check.package
                factory.shellcheck.check.package
                factory.shfmt.check.package
                factory.markdownlint-cli2.check.package
                factory.actionlint.check.package
                factory.semgrep.test.package
                factory.semgrep.check.package
                factory.sonarqube.check.package
                factory.trivy.check.package
                factory.typos.check.package
                factory.vale.check.package
                factory.yamllint.check.package
                factory.taplo.check.package
                factory.taplo.format.package
                factory.nixfmt.fix.package
                factory.shfmt.fix.package
                factory.taplo.fix.package
                factory.editorconfig.fix.package
              ];
            };
            files.entries = {
              ".semgrep/typescript" = copy (factory.semgrep.rulesDir + "/typescript");
              ".semgrep/tests/typescript" = copy (factory.semgrep.test.fixturesDir + "/typescript");
              "sonar-project.properties" = copy (
                factory.sonarqube.withProject {
                  projectKey = "quantile-co_quantile.co";
                  roots = [
                    "apps"
                    "packages"
                    "vitest.config.mts"
                  ];
                }
              );
              "README.md" = {
                source = factory.readme.withProject {
                  name = "quantile.co";
                  description = "Quantile marketing site";
                };
                mode = "seed";
              };
              "package.json" = {
                source = factory.pnpm.packageJsonFile;
                mode = "seed";
              };
              "pnpm-workspace.yaml" = {
                source = factory.pnpm.workspaceFile;
                mode = "seed";
              };
              "turbo.json" = {
                source = factory.turbo.configFile;
                mode = "seed";
              };
              "LICENSE" = copy factory.license.mitFile;
              "NOTICE.md" = copy factory.license.noticeFile;
              ".gitignore" = copy site.git.ignoreFile;
              ".envrc" = copy factory.direnv.configFile;
              ".agents/setup" = copy factory.amp.setupFile;
              ".agents/resume" = copy factory.amp.resumeFile;
              ".amp/plugins/factory.js" = copy factory.amp.pluginFile;
              ".husky/pre-push" = copy factory.husky.prePushFile;
              ".editorconfig" = copy factory.editorconfig.configFile;
              ".editorconfig-checker.json" = copy site.editorconfig.checker.configFile;
              ".markdownlint-cli2.jsonc" = copy factory.markdownlint-cli2.configFile;
              ".pre-commit-config.yaml" = copy factory.prek.configFile;
              ".gitleaks.toml" = copy factory.gitleaks.configFile;
              ".cz.toml" = copy factory.commitizen.configFile;
              ".shellcheckrc" = copy factory.shellcheck.configFile;
              "statix.toml" = copy (
                pkgs.writeText "statix.toml" ''
                  disabled = ["manual_inherit_from"]
                ''
              );
              "taplo.toml" = copy factory.taplo.configFile;
              "trivy.yaml" = copy factory.trivy.configFile;
              "typos.toml" = copy factory.typos.configFile;
              ".vale.ini" = copy site.vale.configFile;
              ".vale" = copy factory.vale.stylesDirectory;
              ".yamllint.yaml" = copy factory.yamllint.configFile;
              ".oxlintrc.json" = copy site.oxlint.configFile;
              ".oxlint/plugin.ts" = copy factory.oxlint.pluginFile;
              ".oxfmtrc.json" = copy factory.oxfmt.configFile;
              "knip.json" = copy site.knip.configFile;
              "apps/web/next.config.ts" = copy site.next.configFile;
              "apps/web/postcss.config.cjs" = copy site.postcss.configFile;
              "apps/web/vitest.config.mts" = copy site.vitest.configFile;
              "apps/web/tsconfig.json" = copy site.typescript.configFile;
              "vitest.config.mts" = copy site.vitest.toolingConfigFile;
              "tsconfig.json" = copy (
                factory.typescript.withOverrides {
                  compilerOptions = {
                    module = "ESNext";
                    moduleResolution = "Bundler";
                    allowImportingTsExtensions = true;
                    types = [ "node" ];
                  };
                  include = [
                    "apps/github/**/*.ts"
                    "apps/repo/**/*.ts"
                  ];
                  exclude = [
                    "**/dist/**"
                    "**/node_modules/**"
                  ];
                }
              );
              ".github/actionlint.yaml" = copy factory.actionlint.configFile;
              ".github/workflows/check.yaml" = copy factory.github.workflows.check.configFile;
              ".github/workflows/github-code-quality.yaml" = copy factory.github.workflows.codeQuality.configFile;
              ".github/workflows/test.yaml" = copy factory.github.workflows.test.configFile;
              ".github/renovate.json" = copy factory.renovate.configFile;
              ".github/workflows/renovate.yaml" = copy factory.github.workflows.renovate.configFile;
              ".semgrep/packs/typescript.yaml" = copy factory.semgrep.packs.typescript;
              ".semgrep/packs/github-actions.yaml" = copy factory.semgrep.packs.github-actions;
              ".semgrepignore" = copy factory.semgrep.ignoreFile;
              "apps/web/app/favicon.ico" = copy "${factory.brand.directory}/favicon.ico";
              "apps/web/app/icon.svg" = copy "${factory.brand.directory}/icon.svg";
              "apps/web/app/apple-icon.png" = copy "${factory.brand.directory}/apple-icon.png";
              "apps/web/app/opengraph-image.png" = copy "${factory.brand.directory}/social-1200x630.png";
              "apps/web/app/opengraph-image.alt.txt" = copy "${factory.brand.directory}/social-1200x630.alt.txt";
              "apps/web/app/twitter-image.png" = copy "${factory.brand.directory}/social-1200x630.png";
              "apps/web/app/twitter-image.alt.txt" = copy "${factory.brand.directory}/social-1200x630.alt.txt";
              "apps/web/app/(root)/brand/opengraph-image.png" =
                copy "${factory.brand.directory}/brand-social-1200x630.png";
              "apps/web/app/(root)/brand/opengraph-image.alt.txt" =
                copy "${factory.brand.directory}/brand-social-1200x630.alt.txt";
              "apps/web/app/(root)/brand/twitter-image.png" =
                copy "${factory.brand.directory}/brand-social-1200x630.png";
              "apps/web/app/(root)/brand/twitter-image.alt.txt" =
                copy "${factory.brand.directory}/brand-social-1200x630.alt.txt";
              "apps/web/public/images/brand/social-preview-1200x630.png" =
                copy "${factory.brand.directory}/social-1200x630.png";
              "apps/web/public/images/brand/logo-dark.svg" = copy "${factory.brand.directory}/logo-dark.svg";
              "apps/web/public/images/brand/logo-light.svg" = copy "${factory.brand.directory}/logo-light.svg";
              "apps/web/public/images/brand/logo-dark-1024.png" =
                copy "${factory.brand.directory}/logo-dark-1024.png";
              "apps/web/public/images/brand/logo-light-1024.png" =
                copy "${factory.brand.directory}/logo-light-1024.png";
              "apps/web/public/images/brand/wordmark-dark.svg" =
                copy "${factory.brand.directory}/wordmark-dark.svg";
              "apps/web/public/images/brand/wordmark-light.svg" =
                copy "${factory.brand.directory}/wordmark-light.svg";
              "apps/web/public/images/brand/wordmark-dark-1600.png" =
                copy "${factory.brand.directory}/wordmark-dark-1600.png";
              "apps/web/public/images/brand/wordmark-light-1600.png" =
                copy "${factory.brand.directory}/wordmark-light-1600.png";
              "apps/web/public/images/brand/x-header-1500x500.png" =
                copy "${factory.brand.directory}/x-header-1500x500.png";
            };
          };
        };
      configurations = lib.genAttrs systems (
        system:
        (lib.evalModules {
          specialArgs = {
            pkgs = import inputs.nixpkgs {
              inherit system;
              config.allowUnfree = true;
            };
            factoryInputs = inputs.factory.inputs;
          };
          modules = [
            inputs.factory.nixModules.default
            project
          ];
        }).config.quantile-co.factory.flake.outputs
      );
    in
    {
      packages = builtins.mapAttrs (_: configuration: configuration.packages) configurations;
      devShells = builtins.mapAttrs (_: configuration: configuration.devShells) configurations;
    };
}
