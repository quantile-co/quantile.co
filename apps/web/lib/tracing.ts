import { ProxyTracerProvider, trace } from "@opentelemetry/api";
import { SimpleSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { OTLPHttpJsonTraceExporter, registerOTel } from "@vercel/otel";

const state = globalThis as typeof globalThis & {
  __quantileTracingRegistration?: Promise<void>;
};

export async function registerTracing(endpoint: string) {
  state.__quantileTracingRegistration ??= (async () => {
    try {
      const url = new URL(endpoint);
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password ||
        url.search ||
        url.hash
      )
        throw new Error("Invalid trace endpoint");
      // biome-ignore lint/style/noProcessEnv: server-only runtime configuration.
      const env = process.env;
      const key = env.CLICKSTACK_INGESTION_API_KEY;
      if (!key) throw new Error("Missing ingestion key");
      if (
        (env.OTEL_EXPORTER_OTLP_HEADERS ?? "") !== "" ||
        (env.OTEL_EXPORTER_OTLP_TRACES_HEADERS ?? "") !== ""
      )
        throw new Error("Ambiguous exporter authentication");
      // The pinned OTel 1.x API exposes its unregistered proxy. Do not let the
      // framework install instrumentation over another integration's provider.
      const provider = trace.getTracerProvider();
      if (
        !(provider instanceof ProxyTracerProvider) ||
        provider.getDelegateTracer("next")
      )
        throw new Error("A tracing provider is already registered");
      // Start exporting on span end; a Vercel function can suspend after its
      // response, before a batch timer runs. @vercel/otel flushes in waitUntil.
      // An explicit exporter also keeps Vercel's own collector from replacing
      // the destination. Delivery remains best-effort, not guaranteed.
      const processor = new SimpleSpanProcessor(
        new OTLPHttpJsonTraceExporter({
          url: url.href,
          timeoutMillis: 5000,
          // Managed ClickStack's ingestion key for this application only.
          headers: { authorization: `Bearer ${key}` },
        }),
      );
      env.NEXT_OTEL_VERBOSE ??= "1";
      registerOTel({
        // Every application shares the ClickStack service; OTEL_SERVICE_NAME
        // overrides this name.
        serviceName: "quantile.co",
        spanProcessors: [processor],
        // Next already instruments fetch; retain its native spans rather than
        // installing a second fetch wrapper or an ambient/default exporter.
        instrumentations: [],
        propagators: ["tracecontext", "baggage"],
      });
      const flush = () => {
        void processor.forceFlush().catch(() => {
          console.error("OTel trace flush failed.");
        });
      };
      for (const event of ["SIGINT", "SIGTERM", "beforeExit"] as const)
        process.once(event, flush);
    } catch {
      // Fail open without exposing credentials or raw transport diagnostics.
      console.error("OTel tracing initialization unavailable.");
    }
  })();
  await state.__quantileTracingRegistration;
}
