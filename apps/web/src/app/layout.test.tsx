import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import Home from "./consulting/page";
import RootLayout from "./layout";

vi.mock("next/font/local", () => ({ default: () => ({ variable: "outfit" }) }));

vi.mock("@/components/FathomAnalytics/FathomAnalytics", () => ({
  FathomAnalytics: () => <span data-analytics-integration="" />,
}));

it("connects the homepage skip link to main content and mounts analytics", () => {
  const html = renderToStaticMarkup(
    <RootLayout>
      <Home />
    </RootLayout>,
  );
  expect(html).toContain('id="main-content"');
  expect(html).toContain('href="#main-content"');
  expect(html).toContain("data-analytics-integration");
});
