"use client";

import { redactAnalyticsUrl } from "@/lib/analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";

export function Analytics() {
  return (
    <VercelAnalytics
      beforeSend={(event) => ({ ...event, url: redactAnalyticsUrl(event.url) })}
    />
  );
}
