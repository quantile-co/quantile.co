{ pkgs, factory }:
{
  toolingConfigFile = factory.oxfmt.formatFile "vitest.config.mts" (
    pkgs.writeText "vitest.config.mts" ''
      import { fileURLToPath } from "node:url";
      import { defineConfig } from "vitest/config";
      export default defineConfig({
        root: fileURLToPath(new URL(".", import.meta.url)),
        test: { include: ["apps/github/**/*.test.ts"] },
      });
    ''
  );
  configFile = factory.oxfmt.formatFile "vitest.config.mts" (
    pkgs.writeText "vitest.config.mts" ''
      import path from "node:path";
      import { fileURLToPath } from "node:url";
      import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
      import { playwright } from "@vitest/browser-playwright";
      import { defineConfig } from "vitest/config";

      const dirname = path.dirname(fileURLToPath(import.meta.url));
      const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
      if (executablePath === undefined || executablePath === "") {
        throw new Error("Enter the direnv shell to use the pinned Playwright browser.");
      }
      const browser = () => ({
        enabled: true,
        headless: true,
        // Native scrollbars must participate in layout, just as in a real browser.
        provider: playwright({ launchOptions: { executablePath, ignoreDefaultArgs: ["--hide-scrollbars"] } }),
        instances: [{ browser: "chromium" as const }],
      });

      export default defineConfig({
        resolve: { alias: { "@": dirname } },
        test: {
          projects: [
            {
              extends: true,
              plugins: [storybookTest({ configDir: path.join(dirname, ".storybook") })],
              test: {
                name: "storybook",
                browser: browser(),
              },
            },
            {
              extends: true,
              test: {
                name: "unit",
                environment: "node",
                include: [
                  "app/**/*.test.{ts,tsx}",
                  "components/**/*.test.{ts,tsx}",
                  "lib/**/*.test.ts",
                  "*.test.ts",
                ],
                exclude: ["**/*.browser.test.{ts,tsx}"],
              },
            },
            {
              extends: true,
              resolve: { alias: { "next/image": fileURLToPath(import.meta.resolve("@quantile-co/quantile.co-testing/next-image")) } },
              optimizeDeps: {
                include: ["@mantine/hooks", "@tabler/icons-react", "next/navigation", "next/navigation.js", "react-dom", "react-dom/client"],
                // Serve the ESM package unbundled, so tests can mock the next/navigation.js it imports.
                exclude: ["@vercel/analytics"],
              },
              test: {
                name: "browser",
                include: ["app/**/*.browser.test.tsx", "components/**/*.browser.test.tsx"],
                browser: browser(),
              },
            },
          ],
        },
      });
    ''
  );
}
