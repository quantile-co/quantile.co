import "@fontsource-variable/outfit";
import "@/styles/globals.css";
import { MantineProvider } from "@mantine/core";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import Home from "./page";
import { theme } from "./theme";
import layoutClasses from "./layout.module.css";

let container: HTMLDivElement;
let root: Root;
const initialViewport = {
  width: window.innerWidth,
  height: window.innerHeight,
};

afterEach(async () => {
  root?.unmount();
  container?.remove();
  window.scrollTo(0, 0);
  await page.viewport(initialViewport.width, initialViewport.height);
});

for (const colorScheme of ["light", "dark"] as const) {
  it(`keeps the consulting-only homepage responsive in ${colorScheme} mode`, async () => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    root.render(
      <MantineProvider forceColorScheme={colorScheme} theme={theme}>
        <div className={layoutClasses.page}>
          <Home />
        </div>
      </MantineProvider>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("h1")).not.toBeNull(),
    );
    await document.fonts.ready;
    const main = container.querySelector("main") as HTMLElement;
    const letter = main.querySelector(
      "article[aria-labelledby]",
    ) as HTMLElement;
    const email = letter.querySelector(
      'a[href="mailto:aj@quantile.co"]',
    ) as HTMLAnchorElement;
    const booking = letter.querySelector(
      '[data-site-cta="booking"]',
    ) as HTMLAnchorElement;

    expect(booking.href).toBe("https://cal.com/aj-welch/book-a-call");
    for (const width of [320, 575, 576, 768, 1440]) {
      await page.viewport(width, 900);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
      const columns = [
        ...letter.querySelectorAll("section[aria-labelledby]"),
      ].filter((section) => section.querySelector("ul"));
      expect(columns).toHaveLength(2);
      const [first, second] = columns.map((column) =>
        column.getBoundingClientRect(),
      );
      expect(first.width).toBeGreaterThan(0);
      expect(second.width).toBeGreaterThan(0);
      if (width < 576) expect(second.top).toBeGreaterThanOrEqual(first.bottom);
      else expect(second.left).toBeGreaterThanOrEqual(first.right);
      const box = booking.getBoundingClientRect();
      expect(box.width).toBeGreaterThan(0);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    email.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(booking);
  });
}
