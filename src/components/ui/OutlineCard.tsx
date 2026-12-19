import type { ReactNode } from "react";

interface OutlineCardProps {
  id?: string;
  variant?: "default" | "project";
  href?: string;
  children: ReactNode;
}

const VARIANTS = {
  default: "rounded-[2.2mm] px-[3.6mm] pt-[3.2mm] pb-[3.4mm]",
  project: "rounded-[2.4mm] px-[4.6mm] pt-[4mm] pb-[4.6mm]",
} as const;

export function OutlineCard({ id, variant = "default", href, children }: OutlineCardProps) {
  const className = `surface-lift block scroll-mt-6 border-[0.35mm] border-on-ink ${
    href
      ? "focus-visible:outline-2 focus-visible:outline-offset-[1.5mm] focus-visible:outline-on-ink"
      : ""
  } ${VARIANTS[variant]}`;

  if (href) {
    return (
      <a id={id} href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <article id={id} className={className}>
      {children}
    </article>
  );
}
