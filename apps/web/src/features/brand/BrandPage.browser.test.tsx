import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import BrandPage from "./BrandPage";

it("offers the matching downloads for each labelled brand preview", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  try {
    root.render(
      <MantineProvider>
        <BrandPage />
      </MantineProvider>,
    );
    await vi.waitFor(() =>
      expect(host.querySelector("article img")).not.toBeNull(),
    );
    for (const [kind, size] of [
      ["logo", 1024],
      ["wordmark", 1600],
    ]) {
      for (const tone of ["light", "dark"]) {
        const opposite = tone === "light" ? "dark" : "light";
        const label = `Quantile ${kind}, ${tone}-background version: ${opposite} ${kind === "logo" ? "mark" : "text"} on a ${tone} background`;
        const card = host
          .querySelector(`img[alt="${label}"]`)
          ?.closest("article");
        if (!card) throw new Error(`Missing preview: ${label}`);
        const base = `/images/brand/${kind}-${tone}`;
        const downloads = [...card.querySelectorAll("a[download]")].map(
          (link) => link.getAttribute("href"),
        );
        expect(downloads).toEqual(
          expect.arrayContaining([`${base}-${size}.png`, `${base}.svg`]),
        );
      }
    }
  } finally {
    root.unmount();
    host.remove();
  }
});
