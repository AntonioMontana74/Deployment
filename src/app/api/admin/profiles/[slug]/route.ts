import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { canManage, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { serializeEnabled, toProfileViewData } from "@/lib/profile";
import { normalizedEnabled, profileSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

async function safeRemoveUpload(url: string) {
  if (!url.startsWith("/uploads/") || url.includes("..")) return;
  try {
    await unlink(join(process.cwd(), "public", url.slice(1)));
  } catch {
    /* file already gone */
  }
}

export async function GET(_request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  const profile = await db.profile.findUnique({ where: { slug } });
  if (!profile || !canManage(user, profile.ownerId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ profile: toProfileViewData(profile) });
}

export async function PUT(request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;

  const existing = await db.profile.findUnique({ where: { slug } });
  if (!existing || !canManage(user, existing.ownerId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Некорректные данные" },
      { status: 400 },
    );
  }

  if (parsed.data.slug !== slug) {
    const taken = await db.profile.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    });
    if (taken && taken.id !== existing.id) {
      return NextResponse.json({ error: "Этот URL уже занят" }, { status: 409 });
    }
  }

  const profile = await db.profile.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      enabled: serializeEnabled(normalizedEnabled(parsed.data.enabled)),
    },
  });

  if (existing.photoUrl !== profile.photoUrl) await safeRemoveUpload(existing.photoUrl);

  return NextResponse.json({ profile: toProfileViewData(profile) });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;

  const profile = await db.profile.findUnique({ where: { slug } });
  if (!profile || !canManage(user, profile.ownerId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.profile.delete({ where: { id: profile.id } });
  await safeRemoveUpload(profile.photoUrl);
  return NextResponse.json({ ok: true });
}
