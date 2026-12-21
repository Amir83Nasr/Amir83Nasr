import type { ReactNode } from "react";
import type { Language } from "../../lib/i18n";
import { useLanguage } from "../LanguageContext";

export type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  label: string;
  side?: TooltipSide;
  lang?: Language;
  children: ReactNode;
}

export function Tooltip({ label, side = "top", lang, children }: TooltipProps) {
  const { locale } = useLanguage();
  const dir = lang ? (lang === "fa" ? "rtl" : "ltr") : locale.dir;
  return (
    <span className="tooltip relative inline-flex" data-side={side}>
      {children}
      <span dir={dir} lang={lang} className="tooltip-bubble" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
