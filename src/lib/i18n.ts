export type Language = "en" | "fa";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;
const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"] as const;

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String(PERSIAN_DIGITS.indexOf(digit as (typeof PERSIAN_DIGITS)[number])),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String(ARABIC_DIGITS.indexOf(digit as (typeof ARABIC_DIGITS)[number])),
    );
}

export function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const pathname = window.location.pathname;
    if (/^\/fa(\/|$)/.test(pathname)) return "fa";

    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang");
    if (paramLang === "fa" || paramLang === "en") return paramLang;

    return "en";
  } catch {
    return "en";
  }
}
