import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WebAnalytics } from "./WebAnalytics";

// @vercel/analytics/next imports next/navigation.js.
vi.mock("next/navigation.js", () => ({
  useParams: () => ({}),
  usePathname: () => "/brand",
  useSearchParams: () => new URLSearchParams(),
}));

type BeforeSend = (event: { type: "pageview"; url: string }) => unknown;

let container: HTMLDivElement;
let root: Root;
let appendToHead: ReturnType<typeof vi.spyOn>;

function queued(name: string) {
  return (window.vaq ?? []).filter(([command]) => command === name);
}

function beforeSend() {
  const [[, handler] = []] = queued("beforeSend");
  if (typeof handler !== "function") throw new Error("Missing beforeSend");
  return handler as BeforeSend;
}

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // Keep the tracker inert: record the script tag without downloading it.
  appendToHead = vi
    .spyOn(document.head, "appendChild")
    .mockImplementation((node) => node);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<WebAnalytics />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  delete window.va;
  delete window.vaq;
  delete window.vam;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("loads the same-origin production script and queues one page view", () => {
  const appended = appendToHead.mock.calls;
  expect(appended).toHaveLength(1);
  const script = appended[0][0] as HTMLScriptElement;
  expect(new URL(script.src).origin).toBe(window.location.origin);
  expect(new URL(script.src).pathname).toBe("/_vercel/insights/script.js");
  expect(script.defer).toBe(true);
  expect(queued("pageview")).toEqual([
    ["pageview", { route: "/brand", path: "/brand" }],
  ]);
});

it("drops query strings and fragments but keeps the page", () => {
  expect(
    beforeSend()({
      type: "pageview",
      url: "https://quantile.co/brand?email=a%40b.test&ref=x#logos",
    }),
  ).toEqual({ type: "pageview", url: "https://quantile.co/brand" });
});

it("sends nothing when the visitor asks not to be tracked", () => {
  vi.spyOn(navigator, "doNotTrack", "get").mockReturnValue("1");
  expect(
    beforeSend()({ type: "pageview", url: "https://quantile.co/" }),
  ).toBeNull();
});
