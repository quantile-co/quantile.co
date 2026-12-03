import "@/styles/globals.css";
import "@/styles/preview-font.css";
import { createRoot, type Root } from "react-dom/client";
import { afterAll, afterEach, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { NewsletterArticleListItem } from "@/features/newsletter/components/NewsletterArticleListItem/NewsletterArticleListItem";
import { NewsletterHero } from "@/features/newsletter/components/NewsletterHero/NewsletterHero";
import { NewsletterSubscribeForm } from "@/features/newsletter/components/NewsletterSubscribeForm/NewsletterSubscribeForm";
import listingClasses from "@/features/newsletter/newsletter.module.css";

// Next Link reads build-time environment flags outside the Next bundler.
vi.hoisted(() => vi.stubGlobal("process", { env: {} }));
afterAll(() => vi.unstubAllGlobals());

let container: HTMLDivElement;
let root: Root;
let initialViewport: { width: number; height: number } | undefined;

afterEach(async () => {
  root?.unmount();
  container?.remove();
  document.documentElement.classList.remove("dark");
  if (initialViewport) {
    await page.viewport(initialViewport.width, initialViewport.height);
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  it(`reverses the consulting preview in both listing layouts in ${colorScheme} mode`, async () => {
    initialViewport = { width: window.innerWidth, height: window.innerHeight };
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    document.documentElement.classList.toggle("dark", colorScheme === "dark");
    root.render(
      <div className="mx-auto max-w-[45rem] px-(--site-page-padding)">
        {(["grid", "list"] as const).map((variant) => (
          <NewsletterArticleListItem
            key={variant}
            component="aside"
            variant={variant}
            label="Consulting"
            href="/consulting"
            title="Data and AI consulting"
            subtitle="Senior data and AI engineering, working alongside your team."
            image={
              <div className={listingClasses.consultingImage}>
                <svg
                  viewBox="0 0 102 35"
                  className={listingClasses.wordmark}
                  aria-label="Quantile"
                />
              </div>
            }
          />
        ))}
      </div>,
    );
    await vi.waitFor(() =>
      expect(
        container.querySelectorAll('svg[aria-label="Quantile"]'),
      ).toHaveLength(2),
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.viewport(width, 900);
      for (const wordmark of container.querySelectorAll(
        'svg[aria-label="Quantile"]',
      )) {
        const tile = wordmark.parentElement as HTMLElement;
        expect(getComputedStyle(tile).backgroundColor).toBe(
          colorScheme === "light" ? "rgb(9, 9, 11)" : "rgb(250, 250, 250)",
        );
        expect(getComputedStyle(wordmark).backgroundColor).toBe(
          colorScheme === "light" ? "rgb(250, 250, 250)" : "rgb(9, 9, 11)",
        );
        expect(getComputedStyle(wordmark).maskImage).toContain(
          "wordmark-dark.svg",
        );
        expect(wordmark.getBoundingClientRect().width).toBeGreaterThan(0);
        expect(wordmark.getBoundingClientRect().height).toBeGreaterThan(0);
      }
    }
  });

  it(`centers the shared homepage/archive signup under its title in ${colorScheme} mode`, async () => {
    initialViewport = { width: window.innerWidth, height: window.innerHeight };
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    document.documentElement.classList.toggle("dark", colorScheme === "dark");
    root.render(
      <div className="mx-auto max-w-(--site-width) px-(--site-page-padding)">
        <NewsletterHero>
          <NewsletterSubscribeForm layout="compact" showLabel />
        </NewsletterHero>
      </div>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("input")).not.toBeNull(),
    );
    await document.fonts.ready;

    for (const width of [320, 375, 390, 480, 575, 576, 577, 768, 1024, 1440]) {
      await page.viewport(width, 900);
      const title = container.querySelector("h1") as HTMLElement;
      const input = container.querySelector("input") as HTMLElement;
      const titleBox = title.getBoundingClientRect();
      const inputBox = input.getBoundingClientRect();
      expect(
        Math.abs(
          inputBox.left +
            inputBox.width / 2 -
            titleBox.left -
            titleBox.width / 2,
        ),
      ).toBeLessThan(1);
      expect(inputBox.width).toBeGreaterThan(0);
      expect(inputBox.top).toBeGreaterThan(titleBox.bottom);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width);
    }
  });
}
