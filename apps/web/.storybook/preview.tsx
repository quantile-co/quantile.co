import "../src/styles/preview-font.css";
import "../src/styles/globals.css";
import type { Preview } from "@storybook/nextjs-vite";
import { ThemeProvider } from "next-themes";

const preview: Preview = {
  initialGlobals: { theme: "light" },
  globalTypes: {
    theme: {
      description:
        "Initial display theme (the real theme control remains interactive)",
      toolbar: {
        icon: "circlehollow",
        items: ["light", "dark", "auto"],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true },
    a11y: { test: "error" },
    viewport: {
      options: {
        mobile: { name: "Mobile", styles: { width: "390px", height: "844px" } },
        desktop: {
          name: "Desktop",
          styles: { width: "1440px", height: "900px" },
        },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const colorScheme =
        context.globals.theme === "auto" ? "system" : context.globals.theme;
      return (
        <ThemeProvider
          key={colorScheme}
          attribute="class"
          defaultTheme={colorScheme}
          storageKey={`storybook-theme-${colorScheme}`}
          enableSystem
        >
          <Story />
        </ThemeProvider>
      );
    },
  ],
};
export default preview;
