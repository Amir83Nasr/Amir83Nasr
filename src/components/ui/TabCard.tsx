import type { ReactNode } from "react";

interface TabCardProps {
  id?: string;
  title: string;
  className?: string;
  children: ReactNode;
}

export function TabCard({ id, title, className, children }: TabCardProps) {
  return (
    <section id={id} className={`relative scroll-mt-6 pt-tab ${className ?? ""}`}>
      {/* The tab overshoots 1mm behind the body (compensated by pb) so
          subpixel/print antialiasing can't open a paper-coloured seam along
          the shared edge. */}
      <h2 className="sel-ink absolute top-0 left-0 z-0 flex h-[calc(var(--spacing-tab)+1mm)] items-center rounded-t-[4mm] bg-ink px-[5mm] pb-[1mm] text-tab-title leading-none tracking-[0.04em] whitespace-nowrap text-on-ink">
        {title}
      </h2>
      <div className="sel-ink relative z-1 rounded-[0_3.8mm_3.8mm_3.8mm] bg-ink p-[4mm] text-on-ink">
        {children}
      </div>
    </section>
  );
}
