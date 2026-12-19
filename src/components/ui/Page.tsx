import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Banner, type BannerProps } from "./Banner";

const MAX_TILT_DEG = 2.4;

export type PageBanner = string | BannerProps;

export interface PageProps {
  id?: string;
  header?: PageBanner;
  footer?: PageBanner;
  wide?: boolean;
  order?: number;
  children: ReactNode;
}

function resolveBanner(banner: PageBanner): BannerProps {
  return typeof banner === "string" ? { text: banner } : banner;
}

export function Page({
  id,
  header,
  footer,
  wide = false,
  order = 0,
  children,
}: PageProps) {
  const articleRef = useRef<HTMLElement>(null);

  // Drive the tilt from pointer position without re-rendering.
  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    articleRef.current?.setAttribute("data-hover", "");
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const el = articleRef.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--tilt-y", `${((x - 0.5) * 2 * MAX_TILT_DEG).toFixed(3)}deg`);
    el.style.setProperty("--tilt-x", `${((0.5 - y) * 2 * MAX_TILT_DEG).toFixed(3)}deg`);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    const el = articleRef.current;
    if (!el || event.pointerType !== "mouse") return;
    el.removeAttribute("data-hover");
    el.style.removeProperty("--tilt-x");
    el.style.removeProperty("--tilt-y");
  };

  return (
    <article
      ref={articleRef}
      dir="ltr"
      id={id}
      data-page={id}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ "--page-order": order } as CSSProperties}
      className="page-enter page-card relative flex h-page-h w-page-w flex-col overflow-hidden rounded-3xl bg-paper font-display sel-paper leading-[1.1] text-ink antialiased shadow-[0_2px_18px_rgb(0_0_0/0.35)] print:break-after-page print:rounded-none print:shadow-none print:last:break-after-auto"
    >
      {header && (
        <header className="h-banner flex-none">
          <Banner {...resolveBanner(header)} />
        </header>
      )}
      <div className={`min-h-0 flex-1 pt-[8.5mm] pb-[9mm] ${wide ? "px-[9mm]" : "px-[13.5mm]"}`}>
        {children}
      </div>
      {footer && (
        <footer className="h-banner flex-none">
          <Banner {...resolveBanner(footer)} flipped />
        </footer>
      )}
    </article>
  );
}
