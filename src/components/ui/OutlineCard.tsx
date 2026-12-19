import type { ReactNode } from "react";

interface OutlineCardProps {
  id?: string;
  variant?: "default" | "project";
  children: ReactNode;
}

const VARIANTS = {
  default: "rounded-[2.2mm] px-[3.6mm] pt-[3.2mm] pb-[3.4mm]",
  project: "rounded-[2.4mm] px-[4.6mm] pt-[4mm] pb-[4.6mm]",
} as const;

export function OutlineCard({ id, variant = "default", children }: OutlineCardProps) {
  return (
    <article
      id={id}
      className={`surface-lift scroll-mt-6 border-[0.35mm] border-on-ink ${VARIANTS[variant]}`}
    >
      {children}
    </article>
  );
}
