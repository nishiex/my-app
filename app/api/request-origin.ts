import { NextRequest } from "next/server";

function normalizedHost(value: string) {
  return value.trim().toLowerCase().replace(/^www\./, "").split(":")[0];
}

/**
 * Hostinger can terminate TLS and forward requests to the Node process with a
 * different internal origin. Validate the browser origin by hostname instead
 * of comparing NextRequest.origin byte-for-byte, while still rejecting other
 * sites.
 */
export function isAllowedRequestOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") return false;

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0] ?? "";
  const requestHost = forwardedHost || request.headers.get("host") || request.nextUrl.host;
  const originHost = normalizedHost(originUrl.hostname);
  const expectedHost = normalizedHost(requestHost);

  // Accept the apex and www forms of the production domain. The same-host
  // branch keeps local development and preview hosts working as well.
  return originHost === expectedHost || originHost === "arcadelx.games";
}
