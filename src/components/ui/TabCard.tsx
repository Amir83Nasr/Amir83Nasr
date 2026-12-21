import type { ReactNode } from "react";
import { useSpotlight } from "../../lib/spotlight";

interface TabCardProps {
  id?: string;
  title: string;
  className?: string;
  children: ReactNode;
}

export function TabCard({ id, title, className, children }: TabCardProps) {
  const spotlight = useSpotlight<HTMLDivElement>();

  return (
    <section id={id} className={`relative scroll-mt-6 pt-tab ${className ?? ""}`}>
      {/* The tab overshoots 1mm behind the body (compensated by pb) so
          subpixel/print antialiasing can't open a paper-coloured seam along
          the shared edge. */}
      <h2 className="fa-label sel-ink absolute start-0 top-0 z-0 flex h-[calc(var(--spacing-tab)+1mm)] items-center rounded-t-[4mm] bg-ink px-[5mm] pb-[1mm] text-tab-title leading-none tracking-[0.04em] whitespace-nowrap text-on-ink">
        {title}
      </h2>
      <div
        ref={spotlight.ref}
        onPointerMove={spotlight.onPointerMove}
        onPointerLeave={spotlight.onPointerLeave}
        className="spotlight-group sel-ink relative z-1 rounded-b-[3.8mm] bg-ink p-[4mm] text-on-ink ltr:rounded-tr-[3.8mm] rtl:rounded-tl-[3.8mm]"
      >
        {children}
      </div>
    </section>
  );
}
