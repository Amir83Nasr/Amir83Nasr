import type { ReactNode } from "react";

interface PillProps {
  variant?: "default" | "role";
  children: ReactNode;
}

const VARIANTS = {
  default: "h-[11mm] rounded-[2mm] px-[3.4mm] text-[5.1mm] tracking-[0.03em]",
  role: "h-[13.4mm] rounded-[2.8mm] px-[5.4mm] text-[6.3mm] tracking-[0.04em]",
} as const;

export function Pill({ variant = "default", children }: PillProps) {
  return (
    <span
      className={`surface-lift surface-lift-pill inline-flex items-center justify-center bg-accent sel-accent leading-none whitespace-nowrap text-on-ink uppercase ${VARIANTS[variant]}`}
    >
      {children}
    </span>
  );
}
