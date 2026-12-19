"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/slug";
import type { ProfileViewData } from "@/lib/profile";
import { IconArrowUpRight, IconCopy } from "@/components/icons";

type AdminUser = { id: string; email: string; name: string; role: "ADMIN" | "OWNER" };

export function Dashboard({
  initialProfiles,
  isAdmin,
  initialUsers,
  currentUserId,
}: {
  initialProfiles: ProfileViewData[];
  isAdmin: boolean;
  initialUsers: AdminUser[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [profiles, setProfiles] = useState(initialProfiles);
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [position, setPosition] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [busy, setBusy] = useState(false);

  const [newUser, setNewUser] = useState({ email: "", password: "", name: "", role: "OWNER" });

  const notify = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 2600);
  };

  const onCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const finalSlug = slug || slugify(`${firstName} ${lastName}`);
    try {
      const response = await fetch("/api/admin/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: finalSlug,
          firstName,
          lastName,
          position,
          theme: "dark",
          locale: "ru",
          ...(isAdmin && ownerId ? { ownerId } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Не удалось создать профиль");
        return;
      }
      router.push(`/admin/${data.profile.slug}`);
      router.refresh();
    } catch {
      setError("Ошибка сети");
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (item: ProfileViewData) => {
    if (!window.confirm(`Удалить профиль /${item.slug}? Это нельзя отменить.`)) return;
    const response = await fetch(`/api/admin/profiles/${item.slug}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Не удалось удалить профиль");
      return;
    }
    setProfiles((current) => current.filter((profile) => profile.slug !== item.slug));
    notify("Профиль удалён");
  };

  const onCopyUrl = async (item: ProfileViewData) => {
    const url = `${window.location.origin}/${item.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      notify(`Ссылка скопирована: ${url}`);
    } catch {
      notify(url);
    }
  };

  const onCreateUser = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Не удалось создать пользователя");
      return;
    }
    setUsers((current) => [data.user, ...current]);
    setNewUser({ email: "", password: "", name: "", role: "OWNER" });
    notify("Пользователь создан");
  };

  return (
    <main className="admin-container">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">CONTROL CENTER / 01</span>
          <h1 className="admin-title">Профили</h1>
          <p className="admin-desc">
            Создавайте карточки для NFC-носителей, редактируйте контакты и оформление. Каждый
            профиль доступен по собственному адресу.
          </p>
        </div>
        <Link className="ghost-button" href="/" target="_blank">
          Открыть сайт <IconArrowUpRight style={{ width: 13, height: 13 }} />
        </Link>
      </div>

      {notice ? <div className="login-error" style={{ color: "#8fd4a8", borderColor: "rgba(143,212,168,.35)" }}>{notice}</div> : null}
      {error ? <div className="login-error">{error}</div> : null}

      <section className="admin-card admin-card-pad" style={{ marginBottom: 18 }}>
        <h2 className="admin-section-title">Новый профиль</h2>
        <p className="admin-section-hint">
          URL формируется автоматически из имени, но его можно изменить вручную.
        </p>
        <form className="form-grid" onSubmit={onCreate}>
          <div className="field">
            <label htmlFor="firstName">Имя</label>
            <input
              id="firstName"
              required
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value);
                if (!slugTouched) setSlug(slugify(event.target.value));
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="lastName">Фамилия</label>
            <input
              id="lastName"
              required
              value={lastName}
              onChange={(event) => {
                setLastName(event.target.value);
                if (!slugTouched) setSlug(slugify(`${firstName} ${event.target.value}`));
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="position">Должность</label>
            <input
              id="position"
              value={position}
              onChange={(event) => setPosition(event.target.value)}
              placeholder="Founder & Entrepreneur"
            />
          </div>
          <div className="field">
            <label htmlFor="slug">URL профиля</label>
            <input
              id="slug"
              required
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="alexander"
            />
            <span className="field-hint">onetap.kg/{slug || "username"}</span>
          </div>
          {isAdmin ? (
            <div className="field full">
              <label htmlFor="ownerId">Владелец карточки</label>
              <select
                id="ownerId"
                value={ownerId}
                onChange={(event) => setOwnerId(event.target.value)}
              >
                <option value="">Я (администратор)</option>
                {users.map((user) => (
                  <option value={user.id} key={user.id}>
                    {user.name} — {user.email}
                  </option>
                ))}
              </select>
              <span className="field-hint">
                Выберите клиента — он сможет редактировать эту визитку под своим логином.
              </span>
            </div>
          ) : null}
          <div className="field full">
            <button className="admin-save" type="submit" disabled={busy}>
              {busy ? "СОЗДАЁМ..." : "СОЗДАТЬ ПРОФИЛЬ"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        {profiles.length ? (
          <table className="profile-table">
            <thead>
              <tr>
                <th>Профиль</th>
                <th>Статус</th>
                <th>Просмотры</th>
                <th>Обновлён</th>
                <th style={{ textAlign: "right" }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((profile) => (
                <tr key={profile.slug}>
                  <td>
                    <Link className="row-main" href={`/admin/${profile.slug}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="mini-avatar" src={profile.photoUrl} alt="" />
                      <span>
                        <span className="row-name">
                          {profile.firstName} {profile.lastName}
                        </span>
                        <span className="row-sub">/{profile.slug}</span>
                      </span>
                    </Link>
                  </td>
                  <td>
                    <span className={`status-pill${profile.published ? " on" : ""}`}>
                      {profile.published ? "Активен" : "Скрыт"}
                    </span>
                  </td>
                  <td style={{ color: "#9a9ba2" }}>{profile.views}</td>
                  <td style={{ color: "#777980" }}>—</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="table-btn"
                        onClick={() => onCopyUrl(profile)}
                        title="Скопировать ссылку"
                      >
                        <IconCopy style={{ width: 12, height: 12, verticalAlign: "middle" }} />
                      </button>
                      <Link className="table-btn" href={`/${profile.slug}`} target="_blank">
                        Открыть
                      </Link>
                      <Link className="table-btn" href={`/admin/${profile.slug}`}>
                        Править
                      </Link>
                      <button
                        type="button"
                        className="table-btn danger"
                        onClick={() => onDelete(profile)}
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <h3>Профилей пока нет</h3>
            <p>Создайте первый профиль — он сразу получит персональный URL для NFC-карты.</p>
          </div>
        )}
      </section>

      {isAdmin ? (
        <section className="admin-card admin-card-pad" style={{ marginTop: 18 }}>
          <h2 className="admin-section-title">Пользователи</h2>
          <p className="admin-section-hint">
            Владельцы видят только свои профили. ADMIN видит все карточки и может создавать новых
            пользователей.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
            {users.map((user) => (
              <span className="status-pill" key={user.id}>
                {user.name} · {user.email} · {user.role}
              </span>
            ))}
          </div>
          <form className="form-grid" onSubmit={onCreateUser}>
            <div className="field">
              <label>Имя</label>
              <input
                required
                value={newUser.name}
                onChange={(event) => setNewUser({ ...newUser, name: event.target.value })}
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input
                required
                type="email"
                value={newUser.email}
                onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}
              />
            </div>
            <div className="field">
              <label>Пароль</label>
              <input
                required
                minLength={10}
                type="password"
                value={newUser.password}
                onChange={(event) => setNewUser({ ...newUser, password: event.target.value })}
              />
            </div>
            <div className="field">
              <label>Роль</label>
              <select
                value={newUser.role}
                onChange={(event) => setNewUser({ ...newUser, role: event.target.value })}
              >
                <option value="OWNER">OWNER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div className="field full">
              <button className="admin-save" type="submit">
                ДОБАВИТЬ ПОЛЬЗОВАТЕЛЯ
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </main>
  );
}
