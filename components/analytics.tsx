"use client";

import { redactAnalyticsPath, redactAnalyticsUrl } from "@/lib/analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";

// The "@vercel/analytics/next" wrapper takes the route from the params of the
// mounted page. A new meeting opens on the home page, which has none, so the
// wrapper would send the meeting ID. Set the route here instead.
export function Analytics() {
  const pathname = usePathname();

  return (
    <VercelAnalytics
      framework="next"
      basePath={process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_BASEPATH}
      configString={process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_CLIENT_CONFIG}
      route={redactAnalyticsPath(pathname)}
      path={pathname}
      beforeSend={(event) => ({ ...event, url: redactAnalyticsUrl(event.url) })}
    />
  );
}
