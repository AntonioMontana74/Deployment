import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseEnabled, serializeEnabled, toProfileViewData } from "@/lib/profile";
import { createProfileSchema, normalizedEnabled } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profiles = await db.profile.findMany({
    where: user.role === "ADMIN" ? undefined : { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({
    profiles: profiles.map((profile) => toProfileViewData(profile)),
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = createProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Некорректные данные" },
      { status: 400 },
    );
  }

  const { ownerId: requestedOwnerId, ...values } = parsed.data;
  let ownerId = user.id;
  if (user.role === "ADMIN" && requestedOwnerId) {
    const target = await db.user.findUnique({
      where: { id: requestedOwnerId },
      select: { id: true },
    });
    if (!target) return NextResponse.json({ error: "Владелец не найден" }, { status: 400 });
    ownerId = target.id;
  }

  const exists = await db.profile.findUnique({ where: { slug: values.slug }, select: { id: true } });
  if (exists) return NextResponse.json({ error: "Этот URL уже занят" }, { status: 409 });

  const profile = await db.profile.create({
    data: {
      ...values,
      ownerId,
      enabled: serializeEnabled(normalizedEnabled(values.enabled)),
      photoUrl: values.photoUrl || "/avatar-default.svg",
      views: 0,
    },
  });

  return NextResponse.json(
    { profile: { ...toProfileViewData(profile), enabled: parseEnabled(profile.enabled) } },
    { status: 201 },
  );
}
