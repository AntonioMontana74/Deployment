import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { serializeEnabled } from "../src/lib/profile";

const db = new PrismaClient();

const ADMIN_EMAIL = "shaqirovvv@onetap.kg";
const ADMIN_PASSWORD = "kon20088002";

const DEFAULT_ENABLED = {
  instagram: true,
  whatsapp: true,
  telegram: true,
  website: true,
  phone: true,
  email: true,
};

const PERSONAL_ENABLED = { ...DEFAULT_ENABLED, email: false };

async function main() {
  const password = await hash(ADMIN_PASSWORD, 12);

  // Migrate the old demo admin in an existing local database to the new login.
  const legacyAdmin = await db.user.findUnique({ where: { email: "admin@onetap.kg" } });
  if (legacyAdmin) {
    await db.user.update({
      where: { id: legacyAdmin.id },
      data: { email: ADMIN_EMAIL, name: "shaqirovvv", role: "ADMIN", passwordHash: password },
    });
  }

  const admin = await db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { name: "shaqirovvv", role: "ADMIN", passwordHash: password },
    create: { email: ADMIN_EMAIL, name: "shaqirovvv", role: "ADMIN", passwordHash: password },
  });

  const owner = await db.user.upsert({
    where: { email: "owner@onetap.kg" },
    update: { name: "Нурислам", passwordHash: password },
    create: {
      email: "owner@onetap.kg",
      name: "Нурислам",
      role: "OWNER",
      passwordHash: password,
    },
  });

  const demo = {
    firstName: "Нурислам",
    lastName: "Нурличсович",
    position: "Founder & Entrepreneur",
    company: "ONETAP",
    bioRu: "",
    bioKg: "",
    bioEn: "",
    phone: "+996 220 233 693",
    whatsapp: "+996 220 233 693",
    instagram: "https://www.instagram.com/onetap_kg",
    telegram: "@shaqirovvv",
    website: "https://onetap.kg",
    email: "",
    photoUrl: "/avatar-default.svg",
    enabled: serializeEnabled(PERSONAL_ENABLED),
    published: true,
  };

  const alexander = await db.profile.upsert({
    where: { slug: "alexander" },
    update: { ...demo, ownerId: owner.id },
    create: { slug: "alexander", ...demo, ownerId: owner.id, theme: "dark", locale: "ru", views: 128 },
  });

  await db.profile.upsert({
    where: { slug: "onetap" },
    update: {
      ownerId: admin.id,
      firstName: "ONETAP",
      lastName: "Team",
      position: "Digital Identity Platform",
      company: "ONETAP",
      bioRu: "Все контакты в одном касании.",
      bioKg: "Бардык байланыштар бир тийүүдө.",
      bioEn: "All your contacts in one tap.",
      instagram: "onetap_kg",
      telegram: "shaqirovvv",
      whatsapp: "+996 220 233 693",
      website: "https://onetap.kg",
      email: "hello@onetap.kg",
      enabled: serializeEnabled(DEFAULT_ENABLED),
      published: true,
      theme: "dark",
      locale: "en",
    },
    create: {
      slug: "onetap",
      ownerId: admin.id,
      firstName: "ONETAP",
      lastName: "Team",
      position: "Digital Identity Platform",
      company: "ONETAP",
      bioRu: "Все контакты в одном касании.",
      bioKg: "Бардык байланыштар бир тийүүдө.",
      bioEn: "All your contacts in one tap.",
      instagram: "onetap_kg",
      telegram: "shaqirovvv",
      whatsapp: "+996 220 233 693",
      website: "https://onetap.kg",
      email: "hello@onetap.kg",
      enabled: serializeEnabled(DEFAULT_ENABLED),
      published: true,
      theme: "dark",
      locale: "en",
      views: 64,
    },
  });

  if ((await db.visit.count({ where: { profileId: alexander.id } })) === 0) {
    await db.visit.createMany({
      data: Array.from({ length: 8 }, (_, index) => ({
        profileId: alexander.id,
        referer: index % 2 ? "https://instagram.com" : null,
        country: "KG",
        createdAt: new Date(Date.now() - index * 3_600_000),
      })),
    });
  }

  console.log("ONETAP seed complete.");
  console.log(`Admin: shaqirovvv / ${ADMIN_PASSWORD} (email: ${ADMIN_EMAIL})`);
  console.log(`Owner: owner@onetap.kg / ${ADMIN_PASSWORD}`);
  console.log("Profiles: /alexander, /onetap");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
