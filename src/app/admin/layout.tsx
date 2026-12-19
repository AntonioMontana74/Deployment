import Link from "next/link";
import { AdminLogout } from "@/components/admin/AdminLogout";
import { Logo } from "@/components/Logo";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) return <div className="admin">{children}</div>;

  return (
    <div className="admin">
      <header className="admin-topbar">
        <Logo href="/admin" caption={false} />
        <div className="admin-user">
          <span className="admin-user-email">{user.email}</span>
          <span className="admin-avatar">{user.name.slice(0, 1).toUpperCase()}</span>
          <AdminLogout />
        </div>
      </header>
      {children}
    </div>
  );
}

export const metadata = { title: "Admin — ONETAP", robots: { index: false, follow: false } };
