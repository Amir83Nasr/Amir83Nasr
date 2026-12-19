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
      <h2 className="absolute top-0 left-0 z-0 flex h-tab items-center rounded-t-[4mm] bg-ink sel-ink px-[5mm] text-tab-title leading-none tracking-[0.04em] whitespace-nowrap text-on-ink">
        {title}
      </h2>
      <div className="relative z-1 rounded-[0_3.8mm_3.8mm_3.8mm] bg-ink sel-ink p-[4mm] text-on-ink">
        {children}
      </div>
    </section>
  );
}
