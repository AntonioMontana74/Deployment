import type { Profile } from "@prisma/client";
import { getBaseUrl } from "./base-url";

export type LinkKey =
  | "instagram"
  | "whatsapp"
  | "telegram"
  | "website"
  | "phone"
  | "email";

export const LINK_KEYS: LinkKey[] = [
  "instagram",
  "whatsapp",
  "telegram",
  "website",
  "phone",
  "email",
];

export const DEFAULT_ENABLED: Record<LinkKey, boolean> = {
  instagram: true,
  whatsapp: true,
  telegram: true,
  website: true,
  phone: true,
  email: true,
};

export type ProfileViewData = {
  slug: string;
  firstName: string;
  lastName: string;
  position: string;
  company: string;
  bioRu: string;
  bioKg: string;
  bioEn: string;
  photoUrl: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  whatsapp: string;
  telegram: string;
  theme: string;
  locale: string;
  enabled: Record<LinkKey, boolean>;
  published: boolean;
  views: number;
};

export type NormalizedLink = { href: string; value: string };

export type NormalizedLinks = Record<LinkKey, NormalizedLink>;

export function parseEnabled(raw: string | Record<string, unknown> | null | undefined) {
  let source: Record<string, unknown> = {};
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") source = parsed as Record<string, unknown>;
    } catch {
      source = {};
    }
  } else if (raw && typeof raw === "object") {
    source = raw;
  }
  return Object.fromEntries(
    LINK_KEYS.map((key) => [key, source[key] !== false]),
  ) as Record<LinkKey, boolean>;
}

export function serializeEnabled(enabled: Record<LinkKey, boolean>) {
  return JSON.stringify(enabled);
}

export function toProfileViewData(profile: Profile): ProfileViewData {
  return {
    slug: profile.slug,
    firstName: profile.firstName,
    lastName: profile.lastName,
    position: profile.position,
    company: profile.company,
    bioRu: profile.bioRu,
    bioKg: profile.bioKg,
    bioEn: profile.bioEn,
    photoUrl: profile.photoUrl,
    phone: profile.phone,
    email: profile.email,
    website: profile.website,
    instagram: profile.instagram,
    whatsapp: profile.whatsapp,
    telegram: profile.telegram,
    theme: profile.theme,
    locale: profile.locale,
    enabled: parseEnabled(profile.enabled),
    published: profile.published,
    views: profile.views,
  };
}

/* ----------------------------- link normalization ---------------------------- */

export function digits(value: string) {
  return value.replace(/\D/g, "");
}

export function formatPhone(value: string) {
  const d = digits(value);
  if (d.length === 12 && d.startsWith("996")) {
    return `+996 ${d.slice(3, 6)} ${d.slice(6, 9)} ${d.slice(9, 12)}`;
  }
  const trimmed = value.trim();
  return trimmed.startsWith("+") ? trimmed : trimmed ? `+${trimmed}` : "";
}

function username(value: string) {
  const trimmed = value.trim().replace(/^@/, "");
  const fromUrl = trimmed.match(
    /^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|t\.me|telegram\.me)\/([^/?#]+)/i,
  );
  const raw = fromUrl ? fromUrl[1] : trimmed.split(/[/?#]/)[0];
  return raw.replace(/[^A-Za-z0-9_.]/g, "").slice(0, 30);
}

function normalizeWebsite(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function buildLinks(profile: Pick<ProfileViewData, keyof NormalizedLinks>): NormalizedLinks {
  const phoneDigits = digits(profile.phone);
  const waDigits = digits(profile.whatsapp || profile.phone);
  const ig = username(profile.instagram);
  const tg = username(profile.telegram);
  const site = normalizeWebsite(profile.website);
  const mail = profile.email.trim();

  return {
    instagram: {
      href: ig ? `https://instagram.com/${ig}` : "",
      value: ig ? `@${ig}` : "",
    },
    whatsapp: {
      href: waDigits ? `https://wa.me/${waDigits}` : "",
      value: waDigits ? formatPhone(waDigits) : "",
    },
    telegram: {
      href: tg ? `https://t.me/${tg}` : "",
      value: tg ? `@${tg}` : "",
    },
    website: {
      href: site,
      value: site.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    },
    phone: {
      href: phoneDigits ? `tel:+${phoneDigits.replace(/^\+/, "")}` : "",
      value: formatPhone(profile.phone),
    },
    email: {
      href: mail ? `mailto:${mail}` : "",
      value: mail,
    },
  };
}

export function profileName(profile: Pick<ProfileViewData, "firstName" | "lastName">) {
  return `${profile.firstName} ${profile.lastName}`.trim();
}

/* --------------------------------- vCard ------------------------------------ */

function escapeVCard(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function fold(line: string) {
  // RFC 6350 recommends folding lines longer than 75 octets.
  const limit = 72;
  if (Buffer.byteLength(line, "utf8") <= limit) return line;
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    if (Buffer.byteLength(current + char, "utf8") > limit) {
      parts.push(current);
      current = " " + char;
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts.join("\r\n");
}

export function buildVCard(profile: ProfileViewData) {
  const links = buildLinks(profile);
  const name = profileName(profile);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(profile.lastName)};${escapeVCard(profile.firstName)};;;`,
    `FN:${escapeVCard(name)}`,
    profile.company ? `ORG:${escapeVCard(profile.company)}` : "",
    profile.position ? `TITLE:${escapeVCard(profile.position)}` : "",
    links.phone.href ? `TEL;TYPE=CELL,VOICE:${escapeVCard(links.phone.href.replace(/^tel:/, ""))}` : "",
    links.whatsapp.href ? `TEL;TYPE=CELL:+${escapeVCard(digits(profile.whatsapp || profile.phone))}` : "",
    links.email.href ? `EMAIL;TYPE=INTERNET,PREF:${escapeVCard(links.email.href.replace(/^mailto:/, ""))}` : "",
    links.website.href ? `URL:${escapeVCard(links.website.href)}` : "",
    links.instagram.href ? `X-INSTAGRAM:${escapeVCard(links.instagram.href)}` : "",
    links.telegram.href ? `X-TELEGRAM:${escapeVCard(links.telegram.href)}` : "",
    profile.bioRu ? `NOTE:${escapeVCard(profile.bioRu)}` : "",
    `SOURCE:${getBaseUrl()}/${profile.slug}`,
    "END:VCARD",
  ].filter(Boolean);

  return `${lines.map(fold).join("\r\n")}\r\n`;
}

/* --------------------------------- slug ------------------------------------- */

export { slugify } from "./slug";
