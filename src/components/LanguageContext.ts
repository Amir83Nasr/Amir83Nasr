import { createContext, useContext } from "react";
import { LOCALES, type LocaleContent } from "../data/locales";
import type { Language } from "../lib/i18n";

export interface LanguageApi {
  lang: Language;
  locale: LocaleContent;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const defaultApi: LanguageApi = {
  lang: "en",
  locale: LOCALES.en,
  setLanguage: () => {},
  toggleLanguage: () => {},
};

export const LanguageContext = createContext<LanguageApi>(defaultApi);

export function useLanguage(): LanguageApi {
  return useContext(LanguageContext);
}
