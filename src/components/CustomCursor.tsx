import { useEffect, useRef, type CSSProperties } from "react";
import { useLanguage } from "./LanguageContext";

type CursorMode = "default" | "page" | "interactive" | "slider" | "copy";

const SLIDER_SELECTOR = "input[type='range']";
const COPY_SELECTOR = "[data-cursor='copy']";
const LIGHT_CURSOR_SELECTOR = "[data-cursor='light']";
const INTERACTIVE_SELECTOR = "a, button, [role='button'], input, textarea, select, summary";
const PAGE_SELECTOR = "article[data-page]";
const DARK_SURFACE_SELECTOR = ".bg-ink, .bg-accent, .bg-black, [data-surface='dark']";
const LIGHT_SURFACE_SELECTOR = ".bg-paper";
const ROTATION_PER_PX = 1.4;

function resolveMode(target: EventTarget | null): CursorMode {
  const el = target instanceof Element ? target : null;
  if (!el) return "default";
  if (el.closest(SLIDER_SELECTOR)) return "slider";
  if (el.closest(COPY_SELECTOR)) return "copy";
  if (el.closest(INTERACTIVE_SELECTOR)) return "interactive";
  if (el.closest(PAGE_SELECTOR)) return "page";
  return "default";
}

export function CustomCursor() {
  const { locale } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const gearRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const enabled =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled) return;

    const root = document.documentElement;
    const container = containerRef.current;
    const dot = dotRef.current;
    const gear = gearRef.current;
    if (!container || !dot || !gear) return;

    root.classList.add("custom-cursor-active");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let lastX = targetX;
    let lastY = targetY;
    let rotation = 0;
    let mode: CursorMode = "default";
    let onLight = false;
    let pressed = false;
    let dragging = false;
    let visible = false;

    const applyVisibility = () => {
      container.style.opacity = visible ? "1" : "0";
    };

    const applyMode = () => {
      container.dataset.mode = mode;
      container.dataset.onLight = onLight ? "true" : "false";
      container.dataset.pressed = pressed ? "true" : "false";
      container.dataset.dragging = dragging ? "true" : "false";
    };

    const applyPosition = () => {
      // The gear tracks the pointer exactly and spins with its travel.
      const distance = Math.hypot(targetX - lastX, targetY - lastY);
      if (distance > 0.01) {
        rotation += distance * ROTATION_PER_PX;
        lastX = targetX;
        lastY = targetY;
        gear.style.transform = `rotate(${rotation.toFixed(2)}deg)`;
      }
      dot.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0) translate(-50%, -50%)`;
    };

    // Write the position straight from the input event (capture phase, before the
    // page's own handlers) so the cursor never waits for another task or frame.
    const onPointerSample = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const x = event.clientX;
      const y = event.clientY;
      if (x === targetX && y === targetY) return;
      targetX = x;
      targetY = y;
      if (!visible) {
        visible = true;
        lastX = targetX;
        lastY = targetY;
        rotation = 0;
        gear.style.transform = "rotate(0deg)";
        applyVisibility();
      }
      applyPosition();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      onPointerSample(event);
      const el = event.target instanceof Element ? event.target : null;
      const nextMode = resolveMode(event.target);
      // Dark icon panels (banners, tabs, the toolbar) sit inside the light paper
      // page, so check the innermost surface instead of just "is it on a page".
      const nextOnLight =
        el !== null &&
        el.closest(LIGHT_CURSOR_SELECTOR) === null &&
        el.closest(LIGHT_SURFACE_SELECTOR) !== null &&
        el.closest(DARK_SURFACE_SELECTOR) === null;
      if (nextMode !== mode || nextOnLight !== onLight) {
        mode = nextMode;
        onLight = nextOnLight;
        applyMode();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pressed = true;
      dragging = event.target instanceof Element && event.target.closest(SLIDER_SELECTOR) !== null;
      applyMode();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pressed = false;
      dragging = false;
      applyMode();
    };

    const hide = () => {
      visible = false;
      applyVisibility();
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hide();
    };

    applyVisibility();
    applyMode();
    applyPosition();

    window.addEventListener("pointermove", onPointerMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true, capture: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true, capture: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true, capture: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", hide);

    return () => {
      root.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", onPointerMove, { capture: true });
      window.removeEventListener("pointerdown", onPointerDown, { capture: true });
      window.removeEventListener("pointerup", onPointerUp, { capture: true });
      window.removeEventListener("pointercancel", onPointerUp, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="custom-cursor print:hidden"
      data-mode="default"
      data-on-light="false"
      data-pressed="false"
      data-dragging="false"
      aria-hidden="true"
    >
      <span
        ref={dotRef}
        className="custom-cursor__dot"
        style={{ "--trail-index": 0 } as CSSProperties}
      >
        <span ref={gearRef} className="custom-cursor__gear">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="6.35" fill="none" stroke="currentColor" strokeWidth="4.1" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(45 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(90 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(135 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(180 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(225 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(270 12 12)" />
            <rect x="10.1" y="1.2" width="3.8" height="6.5" rx="1" transform="rotate(315 12 12)" />
          </svg>
        </span>
        <span className="custom-cursor__copy">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15V6a2 2 0 0 1 2-2h9" />
          </svg>
          <span>{locale.strings.copyBadge}</span>
        </span>
      </span>
    </div>
  );
}
