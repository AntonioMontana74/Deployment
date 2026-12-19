"use client";

import { useEffect, useState } from "react";
import { ThemeLanguageBar } from "./ThemeLanguageBar";
import { isLocale, type Locale } from "@/lib/i18n";

export function LandingHeader() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("ot-theme");
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
      const savedLocale = localStorage.getItem("ot-locale");
      if (isLocale(savedLocale)) setLocale(savedLocale);
    } catch {
      /* ignore */
    }
  }, []);

  const changeTheme = (value: "dark" | "light") => {
    setTheme(value);
    document.documentElement.dataset.theme = value;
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

  return (
    <ThemeLanguageBar
      theme={theme}
      locale={locale}
      onThemeChange={changeTheme}
      onLocaleChange={changeLocale}
    />
  );
}
