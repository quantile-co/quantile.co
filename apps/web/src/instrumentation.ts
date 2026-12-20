export async function register(): Promise<void> {
  // oxlint-disable-next-line node/no-process-env -- Next's server-only runtime entry point.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // oxlint-disable-next-line node/no-process-env -- server-only OTLP configuration.
    const endpoint = process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;
    if (endpoint === undefined || endpoint === "") return;
    const { registerTracing } = await import("./server/tracing");
    await registerTracing(endpoint);
  }
}
