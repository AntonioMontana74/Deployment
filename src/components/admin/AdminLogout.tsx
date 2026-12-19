"use client";

import { useRouter } from "next/navigation";

export function AdminLogout() {
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <button type="button" className="admin-logout" onClick={logout}>
      Выйти
    </button>
  );
}
