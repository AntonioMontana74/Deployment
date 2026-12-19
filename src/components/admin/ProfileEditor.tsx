"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconArrowUpRight, IconDownload } from "@/components/icons";
import type { LinkKey, ProfileViewData } from "@/lib/profile";

const KEYS: LinkKey[] = ["instagram", "whatsapp", "telegram", "website", "phone", "email"];
const LABELS: Record<LinkKey, string> = {
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  website: "Веб-сайт",
  phone: "Телефон",
  email: "Email",
};

export function ProfileEditor({ profile, baseUrl }: { profile: ProfileViewData; baseUrl: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(profile);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = <K extends keyof ProfileViewData>(key: K, value: ProfileViewData[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const flash = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("slug", form.slug);
      body.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Не удалось загрузить фото");
        return;
      }
      set("photoUrl", data.url);
      flash("Фотография загружена — не забудьте сохранить профиль");
    } catch {
      setError("Ошибка загрузки");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/profiles/${profile.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Не удалось сохранить");
        return;
      }
      setForm(data.profile);
      flash("Профиль сохранён");
      router.refresh();
    } catch {
      setError("Ошибка сети");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!window.confirm(`Удалить /${profile.slug}? Это нельзя отменить.`)) return;
    const response = await fetch(`/api/admin/profiles/${profile.slug}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Не удалось удалить");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  const publicUrl = `${baseUrl}/${form.slug}`;

  return (
    <main className="admin-container">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">PROFILE EDITOR / {form.slug}</span>
          <h1 className="admin-title">
            {form.firstName} {form.lastName}
          </h1>
          <p className="admin-desc">
            Изменения применяются сразу после сохранения. NFC-карта ведёт на адрес на этой странице.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="ghost-button" href={`/${profile.slug}`} target="_blank">
            Открыть <IconArrowUpRight style={{ width: 13, height: 13 }} />
          </Link>
          <a className="ghost-button" href={`/api/${profile.slug}/vcard`} download={`${profile.slug}.vcf`}>
            <IconDownload style={{ width: 13, height: 13 }} /> VCF
          </a>
        </div>
      </div>

      {notice ? <div className="login-error" style={{ color: "#8fd4a8", borderColor: "rgba(143,212,168,.35)" }}>{notice}</div> : null}
      {error ? <div className="login-error">{error}</div> : null}

      <form onSubmit={onSave}>
        <section className="admin-card admin-card-pad" style={{ marginBottom: 18 }}>
          <h2 className="admin-section-title">Основное</h2>
          <p className="admin-section-hint">Имя, должность, описание и фотография профиля.</p>

          <div className="photo-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="photo-preview" src={form.photoUrl} alt="Предпросмотр" />
            <div className="photo-actions">
              <button
                type="button"
                className="table-btn"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? "ЗАГРУЗКА..." : "Загрузить фото"}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void onUpload(file);
                }}
              />
              <button
                type="button"
                className="table-btn"
                onClick={() => set("photoUrl", "/avatar-default.svg")}
              >
                Сбросить
              </button>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="firstName">Имя</label>
              <input id="firstName" required value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="lastName">Фамилия</label>
              <input id="lastName" required value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="position">Должность</label>
              <input id="position" value={form.position} onChange={(e) => set("position", e.target.value)} placeholder="Founder & Entrepreneur" />
            </div>
            <div className="field">
              <label htmlFor="company">Организация</label>
              <input id="company" value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="ONETAP" />
            </div>
            <div className="field full">
              <label htmlFor="bioRu">Описание — RU</label>
              <textarea id="bioRu" value={form.bioRu} onChange={(e) => set("bioRu", e.target.value)} placeholder="Создаю возможности через технологии." />
            </div>
            <div className="field full">
              <label htmlFor="bioKg">Описание — KG</label>
              <textarea id="bioKg" value={form.bioKg} onChange={(e) => set("bioKg", e.target.value)} placeholder="Технологиялар аркылуу мүмкүнчүлүктөрдү түзөм." />
            </div>
            <div className="field full">
              <label htmlFor="bioEn">Описание — EN</label>
              <textarea id="bioEn" value={form.bioEn} onChange={(e) => set("bioEn", e.target.value)} placeholder="Creating opportunities through technology." />
            </div>
          </div>
        </section>

        <section className="admin-card admin-card-pad" style={{ marginBottom: 18 }}>
          <h2 className="admin-section-title">Контакты</h2>
          <p className="admin-section-hint">
            Ссылки нормализуются автоматически: @username → t.me/username, номер → wa.me.
          </p>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="phone">Телефон</label>
              <input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+996 220 233 693" />
            </div>
            <div className="field">
              <label htmlFor="whatsapp">WhatsApp</label>
              <input id="whatsapp" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+996 220 233 693" />
            </div>
            <div className="field">
              <label htmlFor="instagram">Instagram</label>
              <input id="instagram" value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="onetap_kg или https://instagram.com/onetap_kg" />
            </div>
            <div className="field">
              <label htmlFor="telegram">Telegram</label>
              <input id="telegram" value={form.telegram} onChange={(e) => set("telegram", e.target.value)} placeholder="shaqirovvv или @shaqirovvv" />
            </div>
            <div className="field">
              <label htmlFor="website">Веб-сайт</label>
              <input id="website" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="onetap.kg" />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="hello@onetap.kg" />
            </div>
          </div>
        </section>

        <section className="admin-card admin-card-pad" style={{ marginBottom: 18 }}>
          <h2 className="admin-section-title">Отображение кнопок</h2>
          <p className="admin-section-hint">Отключённые кнопки не показываются в профиле.</p>
          <div className="toggle-grid">
            {KEYS.map((key) => (
              <div className="toggle-row" key={key}>
                <span>{LABELS[key]}</span>
                <button
                  type="button"
                  className="switch"
                  aria-pressed={form.enabled[key]}
                  aria-label={`${LABELS[key]} ${form.enabled[key] ? "включён" : "выключен"}`}
                  onClick={() => set("enabled", { ...form.enabled, [key]: !form.enabled[key] })}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card admin-card-pad" style={{ marginBottom: 18 }}>
          <h2 className="admin-section-title">Настройки профиля</h2>
          <p className="admin-section-hint">Тема и язык по умолчанию для посетителей, публикация и адрес.</p>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="slug">URL профиля</label>
              <input id="slug" value={form.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
              <span className="field-hint">{publicUrl}</span>
            </div>
            <div className="field">
              <label htmlFor="theme">Тема по умолчанию</label>
              <select id="theme" value={form.theme} onChange={(e) => set("theme", e.target.value)}>
                <option value="dark">Тёмная</option>
                <option value="light">Светлая</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="locale">Язык по умолчанию</label>
              <select id="locale" value={form.locale} onChange={(e) => set("locale", e.target.value)}>
                <option value="ru">RU</option>
                <option value="kg">KG</option>
                <option value="en">EN</option>
              </select>
            </div>
            <div className="field">
              <label>Публикация</label>
              <button
                type="button"
                className="switch"
                aria-pressed={form.published}
                aria-label={form.published ? "Профиль опубликован" : "Профиль скрыт"}
                onClick={() => set("published", !form.published)}
                style={{ marginTop: 6 }}
              />
            </div>
          </div>
        </section>

        <div className="admin-actions">
          <button className="admin-save" type="submit" disabled={saving}>
            {saving ? "СОХРАНЯЕМ..." : "СОХРАНИТЬ ПРОФИЛЬ"}
          </button>
          <button type="button" className="table-btn danger" onClick={onDelete}>
            Удалить профиль
          </button>
          <span className="admin-note">
            Просмотров: {form.views} · NFC-ссылка: {publicUrl}
          </span>
        </div>
      </form>
    </main>
  );
}
