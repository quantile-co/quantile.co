import { expect, it } from "vitest";
import sitemap from "./sitemap";

it("lists only the consulting homepage and brand page", () => {
  expect(
    sitemap()
      .map(({ url }) => url)
      .sort(),
  ).toEqual(["https://quantile.co", "https://quantile.co/brand"]);
});
