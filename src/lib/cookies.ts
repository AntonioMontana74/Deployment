import type { NextRequest } from "next/server";

/** Secure cookies only when the request actually arrives over HTTPS. */
export function isSecureRequest(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return forwarded === "https" || request.nextUrl.protocol === "https:";
}
