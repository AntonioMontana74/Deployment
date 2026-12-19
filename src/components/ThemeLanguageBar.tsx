"use client";

import { Logo } from "./Logo";
import { IconMoon, IconSun } from "./icons";
import { LOCALES, translate, type Locale } from "@/lib/i18n";

export function ThemeLanguageBar({
  theme,
  locale,
  onThemeChange,
  onLocaleChange,
}: {
  theme: "dark" | "light";
  locale: Locale;
  onThemeChange: (theme: "dark" | "light") => void;
  onLocaleChange: (locale: Locale) => void;
}) {
  return (
    <header className="topbar">
      <Logo locale={locale} />
      <div className="top-controls">
        <div className="lang-switch" role="group" aria-label="Language">
          {LOCALES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={locale === item}
              onClick={() => onLocaleChange(item)}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          aria-label={translate(locale, theme === "dark" ? "lightTheme" : "darkTheme")}
          title={translate(locale, theme === "dark" ? "lightTheme" : "darkTheme")}
        >
          {theme === "dark" ? <IconMoon /> : <IconSun />}
        </button>
      </div>
    </header>
  );
}
