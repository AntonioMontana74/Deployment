import Link from "next/link";
import { LandingHeader } from "@/components/LandingHeader";
import { IconArrowUpRight } from "@/components/icons";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const profiles = await db.profile.findMany({
    where: { published: true },
    select: {
      slug: true,
      firstName: true,
      lastName: true,
      position: true,
      photoUrl: true,
      views: true,
    },
    orderBy: [{ views: "desc" }, { createdAt: "desc" }],
    take: 6,
  });

  return (
    <div className="site-shell">
      <main className="landing">
        <LandingHeader />

        <section className="landing-main">
          <p className="admin-eyebrow">DIGITAL IDENTITY PLATFORM</p>
          <h1 className="landing-title">
            ONE TAP.
            <span>YOUR WORLD.</span>
          </h1>
          <p className="landing-sub">
            Все контакты в одном касании. Персональная страница, которая открывается с NFC-карты —
            чистый, быстрый интерфейс, который производит впечатление.
          </p>
          <div className="landing-actions">
            <Link className="solid-button-small" href="/admin">
              ADMIN PANEL
            </Link>
            {profiles[0] ? (
              <Link className="ghost-button" href={`/${profiles[0].slug}`}>
                Пример профиля <IconArrowUpRight style={{ width: 13, height: 13 }} />
              </Link>
            ) : null}
          </div>

          {profiles.length ? (
            <div className="landing-grid">
              {profiles.map((profile, index) => (
                <Link className="landing-card" href={`/${profile.slug}`} key={profile.slug}>
                  <span className="landing-card-index">
                    {String(index + 1).padStart(2, "0")} / {profile.slug}
                  </span>
                  <h3>
                    {profile.firstName} {profile.lastName}
                  </h3>
                  <p>{profile.position || "ONETAP member"}</p>
                </Link>
              ))}
            </div>
          ) : null}
        </section>

        <footer className="footer-note" style={{ textAlign: "left" }}>
          ONETAP · ALL YOUR CONTACTS IN ONE TAP
        </footer>
      </main>
    </div>
  );
}
