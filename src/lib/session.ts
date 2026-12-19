import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "onetap_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = {
  userId: string;
  role: "ADMIN" | "OWNER";
};

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set to a long random value");
    }
  }
  return new TextEncoder().encode(value || "onetap-dev-only-insecure-secret-change-me");
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub || (payload.role !== "ADMIN" && payload.role !== "OWNER")) return null;
    return { userId: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
