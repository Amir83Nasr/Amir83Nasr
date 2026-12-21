import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useLanguage } from "../LanguageContext";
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

export function Page({ id, header, footer, wide = false, order = 0, children }: PageProps) {
  const { locale } = useLanguage();
  const articleRef = useRef<HTMLElement>(null);
  const frameRef = useRef(0);
  const pointRef = useRef({ x: 0, y: 0 });
  const rectRef = useRef<DOMRect | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;
    const onMotionChange = () => {
      reducedMotionRef.current = media.matches;
    };
    media.addEventListener("change", onMotionChange);

    const el = articleRef.current;
    let observer: IntersectionObserver | undefined;
    if (el && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              el.setAttribute("data-in-view", "");
            } else {
              el.removeAttribute("data-in-view");
            }
          }
        },
        { rootMargin: "120px" },
      );
      observer.observe(el);
    } else if (el) {
      el.setAttribute("data-in-view", "");
    }

    const hoverMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
    const invalidateRect = () => {
      rectRef.current = null;
    };
    const bindHoverListeners = () => {
      if (hoverMedia.matches) {
        window.addEventListener("scroll", invalidateRect, { passive: true, capture: true });
        window.addEventListener("resize", invalidateRect, { passive: true });
      } else {
        window.removeEventListener("scroll", invalidateRect, { capture: true });
        window.removeEventListener("resize", invalidateRect);
        rectRef.current = null;
      }
    };
    bindHoverListeners();
    hoverMedia.addEventListener("change", bindHoverListeners);

    return () => {
      media.removeEventListener("change", onMotionChange);
      hoverMedia.removeEventListener("change", bindHoverListeners);
      observer?.disconnect();
      window.removeEventListener("scroll", invalidateRect, { capture: true });
      window.removeEventListener("resize", invalidateRect);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  // Drive the tilt from pointer position without re-rendering.
  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = articleRef.current;
    if (!el) return;
    rectRef.current = el.getBoundingClientRect();
    el.setAttribute("data-hover", "");
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    if (reducedMotionRef.current) return;
    pointRef.current.x = event.clientX;
    pointRef.current.y = event.clientY;
    // Batch to one style write per frame so pointer tracking stays cheap.
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const el = articleRef.current;
      if (!el) return;
      const rect = rectRef.current ?? el.getBoundingClientRect();
      rectRef.current = rect;
      if (!rect.width || !rect.height) return;
      const x = (pointRef.current.x - rect.left) / rect.width;
      const y = (pointRef.current.y - rect.top) / rect.height;
      el.style.setProperty("--tilt-y", `${((x - 0.5) * 2 * MAX_TILT_DEG).toFixed(3)}deg`);
      el.style.setProperty("--tilt-x", `${((0.5 - y) * 2 * MAX_TILT_DEG).toFixed(3)}deg`);
    });
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    const el = articleRef.current;
    if (!el || event.pointerType !== "mouse") return;
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    rectRef.current = null;
    el.removeAttribute("data-hover");
    el.style.removeProperty("--tilt-x");
    el.style.removeProperty("--tilt-y");
  };

  return (
    <article
      ref={articleRef}
      dir={locale.dir}
      id={id}
      data-page={id}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ "--page-order": order } as CSSProperties}
      className="page-card sel-paper relative flex h-page-h w-page-w flex-col overflow-hidden rounded-3xl bg-paper font-display leading-[1.1] text-ink antialiased shadow-[0_2px_18px_rgb(0_0_0/0.35)] print:break-after-page print:rounded-none print:shadow-none print:last:break-after-auto"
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
