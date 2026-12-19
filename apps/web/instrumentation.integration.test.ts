import {
  context,
  createTraceState,
  propagation,
  SpanKind,
  SpanStatusCode,
  trace,
} from "@opentelemetry/api";
import {
  afterEach,
  beforeEach,
  expect,
  it,
  type MockInstance,
  vi,
} from "vitest";
import { register } from "./instrumentation";

const events = ["SIGINT", "SIGTERM", "beforeExit"] as const;
const originalListeners = new Map(
  events.map((event) => [event, process.listeners(event)]),
);
let registration: MockInstance<typeof trace.setGlobalTracerProvider>;
beforeEach(() => {
  registration = vi.spyOn(trace, "setGlobalTracerProvider");
  vi.stubEnv("NEXT_RUNTIME", "nodejs");
  vi.stubEnv("NEXT_OTEL_VERBOSE", undefined);
  vi.stubEnv(
    "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
    "https://ingest.example.test:4318/otel/v1/traces",
  );
  vi.stubEnv(
    "OTEL_EXPORTER_OTLP_TRACES_HEADERS",
    "authorization=Bearer%20synthetic-ingestion-key",
  );
});
afterEach(async () => {
  for (const [provider] of registration.mock.calls)
    await (
      provider as typeof provider & { shutdown?: () => Promise<void> }
    ).shutdown?.();
  trace.disable();
  context.disable();
  propagation.disable();
  for (const event of events)
    for (const listener of process.listeners(event))
      if (originalListeners.get(event)?.includes(listener) !== true)
        process.removeListener(event, listener);
  delete (globalThis as { __quantileTracingRegistration?: Promise<void> })
    .__quantileTracingRegistration;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it.each([
  "path",
  "no-headers",
  "no-authorization",
  "bad-headers",
  "existing-provider",
])(
  "disables %s without replacing providers or exposing credentials",
  async (scenario) => {
    const previous = trace.getTracer("existing");
    if (scenario === "existing-provider") {
      trace.setGlobalTracerProvider({ getTracer: () => previous });
      registration.mockClear();
    }
    const diagnostics = vi.spyOn(console, "error").mockImplementation(() => {});
    if (scenario === "path")
      vi.stubEnv(
        "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
        "http://ingest.example.test/private-path",
      );
    if (scenario === "no-headers")
      vi.stubEnv("OTEL_EXPORTER_OTLP_TRACES_HEADERS", undefined);
    if (scenario === "no-authorization")
      vi.stubEnv("OTEL_EXPORTER_OTLP_TRACES_HEADERS", "x-synthetic=value");
    if (scenario === "bad-headers")
      vi.stubEnv(
        "OTEL_EXPORTER_OTLP_TRACES_HEADERS",
        "authorization=Bearer%2synthetic-ingestion-key",
      );
    await expect(register()).resolves.toBeUndefined();
    expect(registration).not.toHaveBeenCalled();
    if (scenario === "existing-provider")
      expect(trace.getTracer("existing")).toBe(previous);
    expect(diagnostics).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(diagnostics.mock.calls)).not.toMatch(
      /synthetic|ingest.example|private-path/,
    );
  },
);

it("exports native spans without URL query strings, with parent correlation, through the maintained serializer", async () => {
  // Intercept fetch, not the exporter or serializer; no network connection opens.
  const endpoint = "https://ingest.example.test:4318/otel/v1/traces";
  const transport = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({}));
  vi.stubEnv("OTEL_SERVICE_NAME", "quantile.co-fixture");
  vi.stubEnv("OTEL_RESOURCE_ATTRIBUTES", "service.namespace=quantile-q1");
  vi.stubEnv("OTEL_EXPORTER_OTLP_ENDPOINT", "https://unrelated.example.test");
  vi.stubEnv(
    "OTEL_EXPORTER_OTLP_HEADERS",
    "authorization=other,x-synthetic=other",
  );
  await register();
  const tracer = trace.getTracer("fixture-scope");
  const root = tracer.startSpan("GET /brand?email=fixture%40example.test", {
    kind: SpanKind.SERVER,
    attributes: {
      "http.method": "GET",
      "http.route": "/brand",
      "http.target": "/brand?email=fixture%40example.test",
      "http.url": "https://quantile.co/brand?token=fixture-token#top",
      "http.referer":
        "https://referrer.example.test/post?utm_campaign=fixture#comments",
      "http.user_agent": "Fixture/1.0 (X11; Linux x86_64)?",
      "fixture.unlisted": "/kept?fixture=unlisted",
      "fixture.array": ["one", "two"],
      "fixture.long": "x".repeat(1024),
    },
    links: [
      {
        context: {
          traceId: "1".repeat(32),
          spanId: "2".repeat(16),
          traceFlags: 1,
          traceState: createTraceState("fixture=value"),
        },
      },
    ],
  });
  root.setStatus({ code: SpanStatusCode.ERROR, message: "fixture-status" });
  root.recordException(new Error("fixture-error"));
  root.addEvent("fixture-event");
  tracer
    .startSpan(
      "fetch GET https://api.example.test/items?token=fixture-token",
      {
        kind: SpanKind.CLIENT,
        attributes: {
          "http.url": "https://api.example.test/items?token=fixture-token",
        },
      },
      trace.setSpan(context.active(), root),
    )
    .end();
  root.end();
  // No forceFlush or batch timer is needed to begin export on span end.
  await vi.waitFor(() => expect(transport).toHaveBeenCalledTimes(2));
  const spans = transport.mock.calls.flatMap(([url, options]) => {
    expect(url).toBe(endpoint);
    expect(options?.method).toBe("POST");
    const sent = new Headers(options?.headers);
    expect(sent.get("authorization")).toBe("Bearer synthetic-ingestion-key");
    expect(sent.has("x-synthetic")).toBe(false);
    expect(typeof options?.body).toBe("string");
    const body = options?.body as string;
    expect(body).not.toContain("synthetic-ingestion-key");
    const groups = JSON.parse(body).resourceSpans;
    const attrs = groups[0].resource.attributes;
    expect(attrs).toContainEqual({
      key: "service.name",
      value: { stringValue: "quantile.co-fixture" },
    });
    expect(attrs).toContainEqual({
      key: "service.namespace",
      value: { stringValue: "quantile-q1" },
    });
    return groups.flatMap(
      (resource: { scopeSpans: { spans: Record<string, unknown>[] }[] }) =>
        resource.scopeSpans.flatMap((scope) => scope.spans),
    );
  });
  expect(spans).toHaveLength(2);
  // Query strings and fragments leave span names and URL attributes; paths,
  // origins and every other attribute remain.
  expect(JSON.stringify(spans)).not.toMatch(/fixture-token|email=|utm_|#/u);
  const exported = spans.find(
    (span: { name: string }) => span.name === "GET /brand",
  );
  const child = spans.find(
    (span: { name: string }) =>
      span.name === "fetch GET https://api.example.test/items",
  );
  expect(child.attributes).toContainEqual({
    key: "http.url",
    value: { stringValue: "https://api.example.test/items" },
  });
  for (const [key, value] of Object.entries({
    "http.method": "GET",
    "http.route": "/brand",
    "http.target": "/brand",
    "http.url": "https://quantile.co/brand",
    "http.referer": "https://referrer.example.test/post",
    "http.user_agent": "Fixture/1.0 (X11; Linux x86_64)?",
    "fixture.unlisted": "/kept?fixture=unlisted",
  }))
    expect(exported.attributes).toContainEqual({
      key,
      value: { stringValue: value },
    });
  expect(child.parentSpanId).toBe(exported.spanId);
  expect(child.traceId).toBe(exported.traceId);
  expect(exported.status).toMatchObject({ code: 2, message: "fixture-status" });
  expect(exported.events.map((event: { name: string }) => event.name)).toEqual([
    "exception",
    "fixture-event",
  ]);
  expect(exported.links[0].traceId).toBe("1".repeat(32));
  expect(exported.attributes).toContainEqual({
    key: "fixture.long",
    value: { stringValue: "x".repeat(1024) },
  });
  expect(exported.attributes).toContainEqual({
    key: "fixture.array",
    value: {
      arrayValue: { values: [{ stringValue: "one" }, { stringValue: "two" }] },
    },
  });
});
