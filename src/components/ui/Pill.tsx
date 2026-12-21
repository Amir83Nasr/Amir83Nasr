import type { ReactNode } from "react";

interface PillProps {
  variant?: "default" | "role";
  children: ReactNode;
}

const VARIANTS = {
  default: "h-[10.4mm] rounded-[2mm] px-[2.3mm] text-pill tracking-[0.03em]",
  role: "h-[13.4mm] rounded-[2.8mm] px-[5.4mm] text-pill-role tracking-[0.04em]",
} as const;

export function Pill({ variant = "default", children }: PillProps) {
  return (
    <span
      className={`fa-label surface-lift surface-lift-pill sel-accent inline-flex items-center justify-center bg-accent leading-none whitespace-nowrap text-on-ink uppercase ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}
