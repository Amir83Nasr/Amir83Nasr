import type { ReactNode } from "react";
import { useLanguage } from "../LanguageContext";

export type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  label: string;
  side?: TooltipSide;
  children: ReactNode;
}

export function Tooltip({ label, side = "top", children }: TooltipProps) {
  const { locale } = useLanguage();
  return (
    <span className="tooltip relative inline-flex" data-side={side}>
      {children}
      <span dir={locale.dir} className="tooltip-bubble" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
