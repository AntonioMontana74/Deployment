import { compare } from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { isSecureRequest } from "@/lib/cookies";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

/** Accept both "shaqirovvv" and "shaqirovvv@onetap.kg". */
function normalizeLogin(value: string) {
  return value.includes("@") ? value : `${value}@onetap.kg`;
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limit = rateLimit(`login:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Слишком много попыток. Попробуйте позже." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Проверьте логин и пароль" }, { status: 400 });
  }

  const email = normalizeLogin(parsed.data.email);
  const user = await db.user.findUnique({ where: { email } });
  const valid = user ? await compare(parsed.data.password, user.passwordHash) : false;
  if (!user || !valid) {
    return NextResponse.json({ error: "Неверные данные для входа" }, { status: 401 });
  }

  const token = await createSessionToken({
    userId: user.id,
    role: user.role as "ADMIN" | "OWNER",
  });
  const response = NextResponse.json({
    ok: true,
    user: { email: user.email, name: user.name, role: user.role },
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
