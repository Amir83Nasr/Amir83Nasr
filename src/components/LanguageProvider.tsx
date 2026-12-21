import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LOCALES } from "../data/locales";
import { SEO_BY_LANG } from "../data/seo";
import { runLanguageFlip } from "../lib/languageFlip";
import { LANGUAGE_STORAGE_KEY, getInitialLanguage, type Language } from "../lib/i18n";
import { LanguageContext } from "./LanguageContext";

function syncUrlForLanguage(next: Language) {
  try {
    const { pathname, search, hash } = window.location;
    if (pathname !== "/" && !/^\/fa\/?$/.test(pathname)) return;
    const targetPath = next === "fa" ? "/fa/" : "/";
    if (pathname !== targetPath) {
      window.history.replaceState(null, "", `${targetPath}${search}${hash}`);
    }
  } catch {
    // History API unavailable; keep the in-memory language.
  }
}

export function LanguageProvider({
  children,
  initialLang,
}: {
  children: ReactNode;
  initialLang?: Language;
}) {
  const [lang, setLang] = useState<Language>(() => initialLang ?? getInitialLanguage());
  const locale = LOCALES[lang];

  // Apply a stored/queried language preference that differs from the prerendered locale.
  useEffect(() => {
    if (!initialLang) return;
    const preferred = getInitialLanguage();
    if (preferred !== initialLang) setLang(preferred);
  }, [initialLang]);

  useEffect(() => {
    const root = document.documentElement;
    const seo = SEO_BY_LANG[lang];
    root.lang = lang;
    root.dir = LOCALES[lang].dir;
    root.dataset.lang = lang;
    document.title = seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", seo.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", seo.canonicalUrl);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Storage unavailable; keep the in-memory language.
    }
  }, [lang]);

  const setLanguage = useCallback((next: Language) => {
    syncUrlForLanguage(next);
    setLang(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    const next: Language = lang === "en" ? "fa" : "en";
    void runLanguageFlip(next, () => {
      syncUrlForLanguage(next);
      setLang(next);
    });
  }, [lang]);

  const api = useMemo(
    () => ({ lang, locale, setLanguage, toggleLanguage }),
    [lang, locale, setLanguage, toggleLanguage],
  );

  return <LanguageContext value={api}>{children}</LanguageContext>;
}
