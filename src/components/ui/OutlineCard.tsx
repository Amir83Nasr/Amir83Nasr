import type { ReactNode } from "react";

interface OutlineCardProps {
  id?: string;
  variant?: "default" | "project";
  href?: string;
  children: ReactNode;
}

const VARIANTS = {
  default: "rounded-[2.2mm] px-[3.6mm] pt-[2.3mm] pb-[2.5mm]",
  project: "rounded-[2.4mm] px-[4.6mm] pt-[4mm] pb-[4.6mm]",
} as const;

export function OutlineCard({ id, variant = "default", href, children }: OutlineCardProps) {
  const className = `surface-lift spotlight-card block scroll-mt-6 border-[0.35mm] border-on-ink ${
    href
      ? "group/card focus-visible:outline-2 focus-visible:outline-offset-[1.5mm] focus-visible:outline-on-ink"
      : ""
  } ${VARIANTS[variant]}`;

  if (href) {
    return (
      <a id={id} href={href} target="_blank" rel="noreferrer" className={className}>
        <SpotlightRing />
        <ArrowIcon />
        <div className="relative z-1">{children}</div>
      </a>
    );
  }

  return (
    <article id={id} className={className}>
      <SpotlightRing />
      <div className="relative z-1">{children}</div>
    </article>
  );
}

function SpotlightRing() {
  return (
    <span className="spotlight-ring" aria-hidden="true">
      <span className="spotlight-ring__glow" />
      <span className="spotlight-ring__inner" />
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="pointer-events-none absolute end-[4.2mm] top-[3.8mm] z-1 size-[4.4mm] -translate-x-1 translate-y-1 text-on-ink opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:translate-x-0 group-hover/card:translate-y-0 group-hover/card:opacity-90 group-focus-visible/card:translate-x-0 group-focus-visible/card:translate-y-0 group-focus-visible/card:opacity-90 motion-reduce:transition-none rtl:translate-x-1 rtl:-scale-x-100 group-hover/card:rtl:translate-x-0 group-focus-visible/card:rtl:translate-x-0 print:hidden"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}
