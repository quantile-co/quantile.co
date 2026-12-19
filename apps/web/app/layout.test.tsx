import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import RootLayout from "./layout";
import Home from "./page";

vi.mock("@/components/WebAnalytics/WebAnalytics", () => ({
  WebAnalytics: () => <span data-analytics-integration="" />,
}));

afterEach(() => vi.unstubAllEnvs());

function render() {
  return renderToStaticMarkup(
    <RootLayout>
      <Home />
    </RootLayout>,
  );
}

it("connects the homepage skip link to main content", () => {
  const html = render();
  expect(html).toContain('id="main-content"');
  expect(html).toContain('href="#main-content"');
});

it.each([
  ["production", true],
  ["development", false],
  ["test", false],
])("mounts analytics only in production builds (%s)", (env, mounted) => {
  vi.stubEnv("NODE_ENV", env);
  expect(render().includes("data-analytics-integration")).toBe(mounted);
});
