"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeLanguageBar } from "@/components/ThemeLanguageBar";
import {
  IconArrowUpRight,
  IconCheck,
  IconCopy,
  IconDownload,
  IconEye,
  IconGlobe,
  IconInstagram,
  IconMail,
  IconPhone,
  IconQr,
  IconShare,
  IconTelegram,
  IconWhatsApp,
} from "@/components/icons";
import { bioForLocale, isLocale, pluralViews, translate, type Locale } from "@/lib/i18n";
import { buildLinks, LINK_KEYS, profileName, type LinkKey, type ProfileViewData } from "@/lib/profile";

const ICONS: Record<LinkKey, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  instagram: IconInstagram,
  whatsapp: IconWhatsApp,
  telegram: IconTelegram,
  website: IconGlobe,
  phone: IconPhone,
  email: IconMail,
};

const visitedThisSession = new Set<string>();

async function copyText(value: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* fall through to legacy path */
  }
  const node = document.createElement("textarea");
  node.value = value;
  node.style.position = "fixed";
  node.style.opacity = "0";
  document.body.appendChild(node);
  node.select();
  const ok = document.execCommand("copy");
  node.remove();
  return ok;
}

export function ProfileView({ profile }: { profile: ProfileViewData }) {
  const [theme, setTheme] = useState<"dark" | "light">(
    profile.theme === "light" ? "light" : "dark",
  );
  const [locale, setLocale] = useState<Locale>(isLocale(profile.locale) ? profile.locale : "ru");
  const [views, setViews] = useState(profile.views);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const links = buildLinks(profile);
  const name = profileName(profile);
  const profileUrl = typeof window === "undefined" ? "" : window.location.origin;
  const bio = bioForLocale(profile, locale);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  /* ----------------------------- preferences -------------------------------- */
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("ot-theme");
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
      const savedLocale = localStorage.getItem("ot-locale");
      if (isLocale(savedLocale)) setLocale(savedLocale);
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const changeTheme = (value: "dark" | "light") => {
    setTheme(value);
    try {
      localStorage.setItem("ot-theme", value);
    } catch {
      /* ignore */
    }
  };

  const changeLocale = (value: Locale) => {
    setLocale(value);
    try {
      localStorage.setItem("ot-locale", value);
    } catch {
      /* ignore */
    }
  };

  /* ------------------------------- visits ----------------------------------- */
  useEffect(() => {
    if (visitedThisSession.has(profile.slug)) return;
    visitedThisSession.add(profile.slug);
    let active = true;
    fetch(`/api/${profile.slug}/visit`, { method: "POST", keepalive: true })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { views?: number } | null) => {
        if (active && typeof data?.views === "number") setViews(data.views);
      })
      .catch(() => {
        /* counter must never break the page */
      });
    return () => {
      active = false;
    };
  }, [profile.slug]);

  /* ------------------------------- reveal ----------------------------------- */
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -20px 0px", threshold: 0.05 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  /* --------------------------------- QR ------------------------------------- */
  useEffect(() => {
    if (!qrOpen || qrImage) return;
    let active = true;
    import("qrcode")
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(`${window.location.origin}/${profile.slug}`, {
          errorCorrectionLevel: "M",
          margin: 1,
          width: 520,
          color: { dark: "#000000ff", light: "#ffffffff" },
        }),
      )
      .then((url) => {
        if (active) setQrImage(url);
      })
      .catch(() => showToast("QR code unavailable"));
    return () => {
      active = false;
    };
  }, [qrOpen, qrImage, profile.slug, showToast]);

  useEffect(() => {
    if (!qrOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQrOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [qrOpen]);

  /* ------------------------------- actions ---------------------------------- */
  const currentUrl = () => `${window.location.origin}/${profile.slug}`;

  const onShare = async () => {
    const url = currentUrl();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: name, text: translate(locale, "tagline"), url });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? translate(locale, "copied") : url);
  };

  const onCopy = async () => {
    const ok = await copyText(currentUrl());
    showToast(ok ? translate(locale, "copied") : currentUrl());
  };

  const visibleLinks = LINK_KEYS.filter(
    (key) => profile.enabled[key] && Boolean(links[key].href),
  );

  return (
    <div className="site-shell">
      <main className="profile-page">
        <div className="reveal" style={{ ["--delay" as string]: "0ms" }}>
          <ThemeLanguageBar
            theme={theme}
            locale={locale}
            onThemeChange={changeTheme}
            onLocaleChange={changeLocale}
          />
        </div>

        <section className="profile-hero">
          <div className="avatar reveal" style={{ ["--delay" as string]: "90ms" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.photoUrl} alt={name} width={116} height={116} />
          </div>
          <h1 className="hero-name reveal" style={{ ["--delay" as string]: "150ms" }}>
            {name}
          </h1>
          {profile.position ? (
            <p className="hero-role reveal" style={{ ["--delay" as string]: "210ms" }}>
              {profile.position}
            </p>
          ) : null}
          {profile.company ? (
            <p className="hero-company reveal" style={{ ["--delay" as string]: "250ms" }}>
              {profile.company}
            </p>
          ) : null}
          {bio ? (
            <p className="hero-bio reveal" style={{ ["--delay" as string]: "300ms" }}>
              {bio}
            </p>
          ) : null}
          <div className="hero-rule reveal" style={{ ["--delay" as string]: "350ms" }} />
        </section>

        {visibleLinks.length ? (
          <section className="reveal" style={{ ["--delay" as string]: "390ms" }}>
            <h2 className="section-label">{translate(locale, "contacts")}</h2>
            <div className="contact-list">
              {visibleLinks.map((key, index) => {
                const Icon = ICONS[key];
                const href = links[key].href;
                const external = /^https?:/.test(href);
                return (
                  <a
                    key={key}
                    className="contact-link reveal"
                    style={{ ["--delay" as string]: `${420 + index * 55}ms` }}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    aria-label={`${translate(locale, key)} — ${links[key].value}`}
                  >
                    <span className="contact-icon">
                      <Icon />
                    </span>
                    <span className="contact-body">
                      <span className="contact-title">{translate(locale, key)}</span>
                      <span className="contact-value">{links[key].value}</span>
                    </span>
                    <span className="contact-arrow">
                      <IconArrowUpRight />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className="action-stack reveal" style={{ ["--delay" as string]: "760ms" }}>
          <a
            className="save-button"
            href={`/api/${profile.slug}/vcard`}
            download={`${profile.slug}.vcf`}
          >
            <IconDownload />
            {translate(locale, "saveContact")}
          </a>
          <div className="utility-row">
            <button
              type="button"
              className="utility-button"
              onClick={onShare}
              title={translate(locale, "share")}
              aria-label={translate(locale, "share")}
            >
              <IconShare />
              {translate(locale, "share")}
            </button>
            <button
              type="button"
              className="utility-button"
              onClick={onCopy}
              title={translate(locale, "copyLink")}
              aria-label={translate(locale, "copyLink")}
            >
              <IconCopy />
              {translate(locale, "copyLink")}
            </button>
            <button
              type="button"
              className="utility-button"
              onClick={() => setQrOpen(true)}
              title={translate(locale, "qrTitle")}
              aria-label={translate(locale, "qrTitle")}
            >
              <IconQr />
              QR
            </button>
          </div>
        </section>

        <footer className="profile-footer reveal" style={{ ["--delay" as string]: "820ms" }}>
          <span className="view-counter" aria-label={`${views} ${pluralViews(views, locale)}`}>
            <IconEye />
            {views} {pluralViews(views, locale)}
          </span>
          <span className="footer-note">ONETAP · ONE TAP. YOUR WORLD.</span>
        </footer>
      </main>

      {qrOpen ? (
        <div className="modal-backdrop" onMouseDown={() => setQrOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={translate(locale, "qrTitle")}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <h2 className="modal-title">{translate(locale, "qrTitle")}</h2>
                <p className="modal-hint">{translate(locale, "qrHint")}</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setQrOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="qr-frame">
              {qrImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrImage} alt="QR code" width={222} height={222} />
              ) : (
                <span className="admin-note">…</span>
              )}
            </div>
            <span className="modal-link">{profileUrl || currentUrl()}</span>
          </div>
        </div>
      ) : null}

      <div className={`toast${toast ? " is-open" : ""}`} role="status" aria-live="polite">
        <span className="toast-dot" />
        <IconCheck style={{ width: 13, height: 13 }} />
        {toast}
      </div>
    </div>
  );
}
