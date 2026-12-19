"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

export function LoginForm({ next = "/admin" }: { next?: string }) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: login, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка входа");
        return;
      }
      router.replace(next.startsWith("/") ? next : "/admin");
      router.refresh();
    } catch {
      setError("Не удалось связаться с сервером");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <form className="login-box" onSubmit={submit}>
        <Logo href="/" caption={false} />
        <h1>ONETAP Admin</h1>
        <p>Войдите, чтобы управлять профилями и NFC-картами.</p>

        <div className="field">
          <label htmlFor="login">Логин</label>
          <input
            id="login"
            name="login"
            type="text"
            autoComplete="username"
            required
            value={login}
            onChange={(event) => setLogin(event.target.value)}
            placeholder="shaqirovvv"
          />
          <span className="field-hint">Можно также ввести shaqirovvv@onetap.kg</span>
        </div>
        <div className="field">
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button className="admin-save" type="submit" disabled={loading}>
          {loading ? "ВХОД..." : "ВОЙТИ В ПАНЕЛЬ"}
        </button>
        {error ? <div className="login-error">{error}</div> : null}
        <LinkBack />
      </form>
    </main>
  );
}

function LinkBack() {
  return (
    <a className="login-back" href="/">
      ← Вернуться на сайт
    </a>
  );
}
