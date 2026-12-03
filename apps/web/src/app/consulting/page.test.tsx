import { expect, it } from "vitest";
import { site } from "@/fns/metadata";
import { metadata } from "./page";

it("sets the consulting title and canonical URL", () => {
  expect(metadata.title).toBe("Data and AI Engineering | Quantile");
  expect(metadata.openGraph?.title).toBe(metadata.title);
  expect(metadata.twitter?.title).toBe(metadata.title);
  expect(metadata.description).toBe(site.description);
  expect(metadata.alternates?.canonical).toBe(`${site.url}/consulting`);
});
