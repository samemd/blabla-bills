// Meeting addresses contain the meeting ID, which gives read access, and for the
// owner also the control token. Neither may reach the analytics provider.
export function redactAnalyticsUrl(url: string): string {
  const { origin, pathname } = new URL(url);
  return origin + redactAnalyticsPath(pathname);
}

export function redactAnalyticsPath(pathname: string): string {
  return pathname.replace(/^\/meeting\/[^/]+/, "/meeting/[id]");
}
