import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import ConsultingPage from "./(site)/consulting/page";
import RootLayout from "./layout";

vi.mock("@/components/FathomAnalytics/FathomAnalytics", () => ({
  FathomAnalytics: () => <span data-analytics-integration="" />,
}));

it("connects the skip link to main content and mounts analytics", () => {
  const html = renderToStaticMarkup(
    <RootLayout>
      <ConsultingPage />
    </RootLayout>,
  );
  expect(html).toContain('id="main-content"');
  expect(html).toContain('href="#main-content"');
  expect(html).toContain("data-analytics-integration");
});
