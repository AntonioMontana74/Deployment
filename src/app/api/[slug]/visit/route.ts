import { NextResponse, type NextRequest } from "next/server";
import { isSecureRequest } from "@/lib/cookies";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function POST(request: NextRequest, { params }: Context) {
  const { slug } = await params;
  const cookieName = `ot_v_${slug}`;
  const alreadyCounted = request.cookies.get(cookieName)?.value === "1";

  const profile = await db.profile.findUnique({ where: { slug }, select: { id: true } });
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (alreadyCounted) {
    const current = await db.profile.findUnique({
      where: { id: profile.id },
      select: { views: true },
    });
    return NextResponse.json({ views: current?.views ?? 0 });
  }

  const referer = (request.headers.get("referer") || "").slice(0, 500) || null;
  const country = (request.headers.get("x-vercel-ip-country") || "").slice(0, 2) || null;

  const [updated] = await db.$transaction([
    db.profile.update({
      where: { id: profile.id },
      data: { views: { increment: 1 } },
      select: { views: true },
    }),
    db.visit.create({ data: { profileId: profile.id, referer, country } }),
  ]);

  const response = NextResponse.json({ views: updated.views });
  response.cookies.set(cookieName, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return response;
}
