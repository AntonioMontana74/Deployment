import { notFound } from "next/navigation";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import { canManage, requireUser } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { db } from "@/lib/db";
import { toProfileViewData } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function EditProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const profile = await db.profile.findUnique({ where: { slug } });
  if (!profile || !canManage(user, profile.ownerId)) notFound();

  return <ProfileEditor profile={toProfileViewData(profile)} baseUrl={getBaseUrl()} />;
}
