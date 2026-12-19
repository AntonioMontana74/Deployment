import { Dashboard } from "@/components/admin/Dashboard";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toProfileViewData } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const user = await requireUser();
  const [profiles, users] = await Promise.all([
    db.profile.findMany({
      where: user.role === "ADMIN" ? undefined : { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    user.role === "ADMIN"
      ? db.user.findMany({
          select: { id: true, email: true, name: true, role: true },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  return (
    <Dashboard
      initialProfiles={profiles.map(toProfileViewData)}
      isAdmin={user.role === "ADMIN"}
      initialUsers={users.map((item) => ({ ...item, role: item.role as "ADMIN" | "OWNER" }))}
      currentUserId={user.id}
    />
  );
}
