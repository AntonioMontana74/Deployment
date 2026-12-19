import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileView } from "./ProfileView";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/base-url";
import { bioForLocale, isLocale } from "@/lib/i18n";
import { buildLinks, profileName, toProfileViewData } from "@/lib/profile";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

async function getProfile(slug: string) {
  const profile = await db.profile.findUnique({ where: { slug } });
  if (!profile || !profile.published) return null;
  return profile;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) return { title: "Profile not found" };

  const locale: "ru" | "kg" | "en" = isLocale(profile.locale) ? profile.locale : "ru";
  const name = profileName(profile);
  const description = bioForLocale(profile, locale).slice(0, 180) ||
    `${name} — ${profile.position || "ONETAP digital identity"}`;
  const photo =
    /^https?:\/\//.test(profile.photoUrl)
      ? profile.photoUrl
      : `${getBaseUrl()}${profile.photoUrl}`;

  return {
    title: `${name} — ${profile.position || "ONETAP"}`,
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: "profile",
      title: name,
      description,
      url: `/${slug}`,
      images: [{ url: photo, width: 400, height: 400, alt: name }],
    },
    twitter: {
      card: "summary",
      title: name,
      description,
      images: [photo],
    },
  };
}

export default async function ProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();

  const view = toProfileViewData(profile);
  const links = buildLinks(view);
  const sameAs = (["instagram", "whatsapp", "telegram", "website"] as const)
    .filter((key) => view.enabled[key])
    .map((key) => links[key].href)
    .filter(Boolean);
  const script = `try{var t=localStorage.getItem('ot-theme')||'${profile.theme === "light" ? "light" : "dark"}';document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='${profile.theme === "light" ? "light" : "dark"}'}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profileName(profile),
    jobTitle: profile.position || undefined,
    worksFor: profile.company ? { "@type": "Organization", name: profile.company } : undefined,
    url: `${getBaseUrl()}/${slug}`,
    telephone: view.enabled.phone ? links.phone.href.replace("tel:", "") || undefined : undefined,
    email: view.enabled.email ? links.email.href.replace("mailto:", "") || undefined : undefined,
    sameAs,
  };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ProfileView profile={view} />
    </>
  );
}
