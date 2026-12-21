import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { LOCALES } from "../data/locales";
import { SEO_BY_LANG } from "../data/seo";
import { runLanguageFlip } from "../lib/languageFlip";
import { getInitialLanguage, type Language } from "../lib/i18n";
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

  // Apply an explicit route/query locale that differs from the prerendered locale.
  useEffect(() => {
    if (!initialLang) return;
    const preferred = getInitialLanguage();
    if (preferred !== initialLang) setLang(preferred);
  }, [initialLang]);

  // Keep document locale, direction, and CSS theme variables in lockstep with the
  // committed React DOM so there is never a frame with mismatched fonts or scale.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = LOCALES[lang].dir;
    root.dataset.lang = lang;
  }, [lang]);

  useEffect(() => {
    const seo = SEO_BY_LANG[lang];
    document.title = seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", seo.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", seo.canonicalUrl);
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
