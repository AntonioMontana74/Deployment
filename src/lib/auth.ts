import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "OWNER";
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const store = await cookies();
  const session = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, role: true },
  });
  if (!user) return null;
  return { ...user, role: user.role as CurrentUser["role"] };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export function canManage(user: CurrentUser, ownerId: string) {
  return user.role === "ADMIN" || user.id === ownerId;
}
