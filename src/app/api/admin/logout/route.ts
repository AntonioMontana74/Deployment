import { NextResponse, type NextRequest } from "next/server";
import { isSecureRequest } from "@/lib/cookies";
import { SESSION_COOKIE } from "@/lib/session";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    path: "/",
    maxAge: 0,
    secure: isSecureRequest(request),
  });
  return response;
}
