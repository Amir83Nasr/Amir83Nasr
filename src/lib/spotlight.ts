import { useEffect, useRef, type PointerEvent } from "react";

const SPOTLIGHT_RADIUS_PX = (56 * 96) / 25.4;

interface SpotlightEntry {
  ring: HTMLElement;
  glow: HTMLElement;
  visible: boolean;
  rect: DOMRect | null;
  width: number;
  height: number;
  lastX: number;
  lastY: number;
}

/**
 * Tracks pointer position across a dark container and moves each nearby
 * `.spotlight-ring__glow` via compositor-only `translate3d`, avoiding
 * per-frame gradient/mask repaints and style inheritance into card content.
 */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const frameRef = useRef(0);
  const pointRef = useRef({ x: 0, y: 0 });
  const activeCardRef = useRef<HTMLElement | null>(null);
  const entriesRef = useRef<SpotlightEntry[] | null>(null);
  const rectsDirtyRef = useRef(true);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hoverMedia = window.matchMedia("(hover: hover) and (pointer: fine)");
    reducedMotionRef.current = media.matches;
    const onChange = () => {
      reducedMotionRef.current = media.matches;
    };
    const markDirty = () => {
      rectsDirtyRef.current = true;
    };
    const bindScroll = () => {
      if (hoverMedia.matches) {
        window.addEventListener("scroll", markDirty, { passive: true, capture: true });
        window.addEventListener("resize", markDirty, { passive: true });
      } else {
        window.removeEventListener("scroll", markDirty, { capture: true });
        window.removeEventListener("resize", markDirty);
      }
    };
    media.addEventListener("change", onChange);
    hoverMedia.addEventListener("change", bindScroll);
    bindScroll();
    return () => {
      media.removeEventListener("change", onChange);
      hoverMedia.removeEventListener("change", bindScroll);
      window.removeEventListener("scroll", markDirty, { capture: true });
      window.removeEventListener("resize", markDirty);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const getEntries = (container: T): SpotlightEntry[] => {
    if (entriesRef.current) return entriesRef.current;
    const entries: SpotlightEntry[] = [];
    const cards = container.querySelectorAll<HTMLElement>(".spotlight-card");
    for (const card of cards) {
      const ring = card.querySelector<HTMLElement>(".spotlight-ring");
      const glow = ring?.querySelector<HTMLElement>(".spotlight-ring__glow");
      if (ring && glow) {
        entries.push({
          ring,
          glow,
          visible: false,
          rect: null,
          width: ring.offsetWidth,
          height: ring.offsetHeight,
          lastX: Number.NaN,
          lastY: Number.NaN,
        });
      }
    }
    entriesRef.current = entries;
    return entries;
  };

  const setActiveCard = (root: T, next: HTMLElement | null) => {
    const prev = activeCardRef.current;
    if (prev === next) return;
    if (prev) prev.removeAttribute("data-focused");
    activeCardRef.current = next;
    if (next) {
      next.setAttribute("data-focused", "");
      root.setAttribute("data-focus-active", "");
    } else {
      root.removeAttribute("data-focus-active");
    }
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    if (event.pointerType !== "mouse") return;
    const root = ref.current;
    if (!root) return;

    // Update focus only when entering a card — crossing the gap between cards
    // keeps the previous card focused so sibling opacity never flickers.
    const hit =
      event.target instanceof Element ? event.target.closest<HTMLElement>(".spotlight-card") : null;
    if (hit && root.contains(hit)) {
      setActiveCard(root, hit);
    }

    if (reducedMotionRef.current) return;
    pointRef.current.x = event.clientX;
    pointRef.current.y = event.clientY;
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const container = ref.current;
      if (!container) return;
      const entries = getEntries(container);
      if (!entries.length) return;
      const { x, y } = pointRef.current;
      const dirty = rectsDirtyRef.current;
      rectsDirtyRef.current = false;
      for (const entry of entries) {
        let rect = dirty ? null : entry.rect;
        if (!rect) {
          rect = entry.ring.getBoundingClientRect();
          entry.rect = rect;
          entry.width = entry.ring.offsetWidth;
          entry.height = entry.ring.offsetHeight;
        }
        if (!rect.width || !rect.height) continue;
        const scaleX = entry.width / rect.width;
        const scaleY = entry.height / rect.height;
        const localX = (x - rect.left) * scaleX;
        const localY = (y - rect.top) * scaleY;
        const dx = localX < 0 ? -localX : localX > entry.width ? localX - entry.width : 0;
        const dy = localY < 0 ? -localY : localY > entry.height ? localY - entry.height : 0;
        const near = dx * dx + dy * dy <= SPOTLIGHT_RADIUS_PX * SPOTLIGHT_RADIUS_PX;
        if (near) {
          if (
            Number.isNaN(entry.lastX) ||
            Math.abs(localX - entry.lastX) >= 0.25 ||
            Math.abs(localY - entry.lastY) >= 0.25
          ) {
            entry.lastX = localX;
            entry.lastY = localY;
            entry.glow.style.transform = `translate3d(${localX.toFixed(1)}px, ${localY.toFixed(1)}px, 0)`;
          }
          if (!entry.visible) {
            entry.visible = true;
            entry.ring.style.opacity = "1";
          }
        } else if (entry.visible) {
          entry.visible = false;
          entry.ring.style.opacity = "0";
        }
      }
    });
  };

  const onPointerLeave = (event: PointerEvent<T>) => {
    if (event.pointerType !== "mouse") return;
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    const root = ref.current;
    if (!root) return;
    setActiveCard(root, null);
    const entries = entriesRef.current;
    if (entries) {
      for (const entry of entries) {
        if (entry.visible) {
          entry.visible = false;
          entry.ring.style.opacity = "0";
        }
      }
    }
    entriesRef.current = null;
  };

  return { ref, onPointerMove, onPointerLeave };
}
