"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import type { ReactElement } from "react";

// Count pages, not the query strings or fragments that links can carry (emails,
// tokens), and honor Do Not Track.
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (navigator.doNotTrack === "1") return null;
  const url = new URL(event.url);
  url.search = "";
  url.hash = "";
  return { ...event, url: url.href };
}

export function WebAnalytics(): ReactElement {
  // The layout mounts this only in production builds, so always load the
  // same-origin production script instead of the debug script from Vercel's CDN.
  return <Analytics mode="production" beforeSend={beforeSend} />;
}
