{
  description = "Quantile marketing site";

  inputs = {
    factory.url = "github:quantile-co/factory/e03629b49927722e85f3dfbb02d817584f33f375";
    nixpkgs.follows = "factory/nixpkgs";
  };

  outputs =
    inputs:
    let
      lib = inputs.nixpkgs.lib;
      # Linux x64 only for now, the one platform Factory's binaries target.
      systems = [ "x86_64-linux" ];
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
            # Build pushes the worker image to Vercel Container Registry.
            # Public identifiers, not credentials.
            github.workflows.build.vcr = {
              teamId = "team_SWcJOnIajY83F2vPJLzgUMDe";
              teamSlug = "quantile-co";
              project = "quantile-co";
              daemons.worker = ".#worker-image";
            };
            flake.packages = {
              direnv = pkgs.direnv;
              renovate = factory.renovate.package;
              # Vercel runs daemons on linux/amd64 only.
              worker-image = site.worker.image;
            };
            flake.devShell = {
              shellHook = lib.concatStringsSep "\n" [
                factory.files.shellHook
                factory.amp.nixcache.shellHook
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
                pkgs.nodejs_26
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
                pkgs.commitizen
                pkgs.nixfmt
                pkgs.deadnix
                pkgs.statix
                factory.editorconfig.checker.package
                factory.markdownlint-cli2.package
              ];
            };
            files.entries = {
              ".semgrep/typescript" = copy (factory.semgrep.rulesDir + "/typescript");
              ".semgrep/tests/typescript" = copy (factory.semgrep.test.fixturesDir + "/typescript");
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
              "factory.json" = {
                source = factory.flake.factoryJsonFile;
                mode = "seed";
              };
              "LICENSE" = copy factory.license.mitFile;
              "NOTICE.md" = copy factory.license.noticeFile;
              ".gitignore" = copy site.git.ignoreFile;
              ".envrc" = copy factory.direnv.configFile;
              ".agents/setup" = copy factory.amp.setupFile;
              ".agents/resume" = copy factory.amp.resumeFile;
              ".amp/plugins/factory.ts" = copy factory.amp.pluginFile;
              ".husky/pre-push" = copy factory.husky.prePushFile;
              ".editorconfig" = copy factory.editorconfig.configFile;
              ".editorconfig-checker.json" = copy site.editorconfig.checker.configFile;
              ".markdownlint-cli2.jsonc" = copy factory.markdownlint-cli2.configFile;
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
                    ".amp/plugins/*.ts"
                    "apps/github/**/*.ts"
                  ];
                  exclude = [
                    "**/dist/**"
                    "**/node_modules/**"
                  ];
                }
              );
              ".github/actionlint.yaml" = copy factory.actionlint.configFile;
              ".github/workflows/check.yaml" = copy factory.github.workflows.check.configFile;
              ".github/workflows/audit.yaml" = copy factory.github.workflows.audit.configFile;
              ".github/workflows/test.yaml" = copy factory.github.workflows.test.configFile;
              ".github/workflows/build.yaml" = copy factory.github.workflows.build.configFile;
              ".github/renovate.json" = copy factory.renovate.configFile;
              ".github/workflows/renovate.yaml" = copy factory.github.workflows.renovate.configFile;
              ".semgrep/packs/typescript.yaml" = copy factory.semgrep.packs.typescript;
              ".semgrep/packs/github-actions.yaml" = copy factory.semgrep.packs.github-actions;
              ".semgrepignore" = copy factory.semgrep.ignoreFile;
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
