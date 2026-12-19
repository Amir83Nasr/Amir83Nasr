import { useEffect, useRef, type CSSProperties } from "react";

type CursorMode = "default" | "page" | "interactive" | "slider";

const SLIDER_SELECTOR = "input[type='range']";
const INTERACTIVE_SELECTOR = "a, button, [role='button'], input, textarea, select, summary";
const PAGE_SELECTOR = "article[data-page]";
const ROTATION_PER_PX = 1.4;

function resolveMode(target: EventTarget | null): CursorMode {
  const el = target instanceof Element ? target : null;
  if (!el) return "default";
  if (el.closest(SLIDER_SELECTOR)) return "slider";
  if (el.closest(INTERACTIVE_SELECTOR)) return "interactive";
  if (el.closest(PAGE_SELECTOR)) return "page";
  return "default";
}

export function CustomCursor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const enabled =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled) return;

    const root = document.documentElement;
    const container = containerRef.current;
    const dot = dotRef.current;
    if (!container || !dot) return;

    root.classList.add("custom-cursor-active");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let lastX = targetX;
    let lastY = targetY;
    let rotation = 0;
    let mode: CursorMode = "default";
    let onPage = false;
    let pressed = false;
    let dragging = false;
    let visible = false;
    let frame = 0;

    const applyVisibility = () => {
      container.style.opacity = visible ? "1" : "0";
    };

    const applyMode = () => {
      container.dataset.mode = mode;
      container.dataset.onPage = onPage ? "true" : "false";
      container.dataset.pressed = pressed ? "true" : "false";
      container.dataset.dragging = dragging ? "true" : "false";
    };

    const tick = () => {
      // The gear tracks the pointer exactly and spins with its travel.
      const distance = Math.hypot(targetX - lastX, targetY - lastY);
      if (distance > 0.01) {
        rotation += distance * ROTATION_PER_PX;
        lastX = targetX;
        lastY = targetY;
      }
      dot.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      dot.style.setProperty("--gear-rotation", `${rotation.toFixed(2)}deg`);
      frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        lastX = targetX;
        lastY = targetY;
        applyVisibility();
      }
      const nextMode = resolveMode(event.target);
      const el = event.target instanceof Element ? event.target : null;
      const nextOnPage = el !== null && el.closest(PAGE_SELECTOR) !== null;
      if (nextMode !== mode || nextOnPage !== onPage) {
        mode = nextMode;
        onPage = nextOnPage;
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
    frame = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", hide);

    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="custom-cursor print:hidden"
      data-mode="default"
      data-on-page="false"
      data-pressed="false"
      data-dragging="false"
      aria-hidden="true"
    >
      <span
        ref={dotRef}
        className="custom-cursor__dot"
        style={{ "--trail-index": 0 } as CSSProperties}
      />
    </div>
  );
}
