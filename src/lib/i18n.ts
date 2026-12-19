export type Locale = "ru" | "kg" | "en";

export const LOCALES: Locale[] = ["ru", "kg", "en"];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && LOCALES.includes(value as Locale);
}

type Dictionary = Record<string, string>;

export const dictionaries: Record<Locale, Dictionary> = {
  ru: {
    digitalIdentity: "DIGITAL IDENTITY",
    tagline: "ONE TAP. YOUR WORLD.",
    contacts: "Контакты",
    saveContact: "SAVE CONTACT",
    share: "Поделиться",
    copyLink: "Скопировать ссылку",
    copied: "Ссылка скопирована",
    qrTitle: "QR-код профиля",
    qrHint: "Наведите камеру, чтобы открыть профиль",
    views: "просмотров",
    visit: "просмотр",
    visits: "просмотра",
    open: "Открыть",
    call: "Позвонить",
    write: "Написать",
    website: "Веб-сайт",
    phone: "Мобильный телефон",
    email: "Email",
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    lightTheme: "Светлая тема",
    darkTheme: "Тёмная тема",
    profileNotFound: "Профиль не найден",
    profileNotFoundHint: "Проверьте ссылку на карте или обратитесь к владельцу.",
    goHome: "На главную",
    owner: "Владелец профиля",
    adminPanel: "Панель управления",
    allRights: "ONETAP · Все контакты в одном касании",
  },
  kg: {
    digitalIdentity: "САНАРЫК ИДЕНТТИК",
    tagline: "БИР ТАП. СЕНИН ДҮЙНӨҢ.",
    contacts: "Байланыштар",
    saveContact: "БАЙЛАНЫШТЫ САКТОО",
    share: "Бөлүшүү",
    copyLink: "Шилтемени көчүрүү",
    copied: "Шилтеме көчүрүлдү",
    qrTitle: "Профилдин QR-коду",
    qrHint: "Профилди ачуу үчүн камераны буруңуз",
    views: "көрүү",
    visit: "көрүү",
    visits: "көрүү",
    open: "Ачуу",
    call: "Чалуу",
    write: "Жазуу",
    website: "Веб-сайт",
    phone: "Мобилдик телефон",
    email: "Email",
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    lightTheme: "Жарык тема",
    darkTheme: "Караңгы тема",
    profileNotFound: "Профиль табылбады",
    profileNotFoundHint: "Картадагы шилтемени текшериңиз же ээсине кайрылыңыз.",
    goHome: "Башкы бетке",
    owner: "Профилдин ээси",
    adminPanel: "Башкаруу панели",
    allRights: "ONETAP · Бардык байланыштар бир тийүүдө",
  },
  en: {
    digitalIdentity: "DIGITAL IDENTITY",
    tagline: "ONE TAP. YOUR WORLD.",
    contacts: "Contacts",
    saveContact: "SAVE CONTACT",
    share: "Share",
    copyLink: "Copy link",
    copied: "Link copied",
    qrTitle: "Profile QR code",
    qrHint: "Point your camera to open the profile",
    views: "views",
    visit: "view",
    visits: "views",
    open: "Open",
    call: "Call",
    write: "Message",
    website: "Website",
    phone: "Mobile phone",
    email: "Email",
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
    profileNotFound: "Profile not found",
    profileNotFoundHint: "Check the link on your card or contact the owner.",
    goHome: "Back to home",
    owner: "Profile owner",
    adminPanel: "Admin panel",
    allRights: "ONETAP · Your whole world in one tap",
  },
};

export function translate(locale: Locale, key: string) {
  return dictionaries[locale][key] ?? dictionaries.en[key] ?? key;
}

export function bioForLocale(profile: {
  bioRu: string;
  bioKg: string;
  bioEn: string;
}, locale: Locale) {
  const value = profile[`bio${locale.toUpperCase()}` as "bioRu" | "bioKg" | "bioEn"];
  return value || profile.bioRu || profile.bioEn || profile.bioKg || "";
}

export function pluralViews(count: number, locale: Locale) {
  if (locale !== "ru") return count === 1 ? translate(locale, "visit") : translate(locale, "views");
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "просмотр";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "просмотра";
  return "просмотров";
}
