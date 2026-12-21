import { preloadAlternateFonts } from "./languageFlip";

const MIN_VISIBLE_MS = 900;
const FONT_WAIT_MS = 900;
const TILE_FLIP_FALLBACK_MS = 520;
const SHEET_FLIP_FALLBACK_MS = 1050;

let finished = false;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function waitForAnimations(prefix: string, fallbackMs: number): Promise<void> {
  const animations = document
    .getAnimations()
    .filter((anim) => anim instanceof CSSAnimation && anim.animationName.startsWith(prefix));
  if (!animations.length) return wait(fallbackMs);
  return Promise.race([
    Promise.allSettled(animations.map((anim) => anim.finished)).then(() => undefined),
    wait(fallbackMs),
  ]);
}

/**
 * Turns the centered brand tile 90deg edge-on, then seamlessly unfolds the real
 * A4 resume sheet from ±90deg to 0deg — sharing the exact same 3D paper-flip
 * DNA as the language switcher on both desktop and mobile.
 */
export async function revealBoot(): Promise<void> {
  if (finished) return;
  finished = true;

  const root = document.documentElement;
  const boot = document.getElementById("boot");
  if (!boot) {
    root.dataset.boot = "revealed";
    preloadAlternateFonts();
    return;
  }

  const fonts =
    "fonts" in document && document.fonts ? document.fonts.ready.catch(() => undefined) : undefined;
  if (fonts) {
    await Promise.race([fonts, wait(FONT_WAIT_MS)]);
  }

  const remaining = MIN_VISIBLE_MS - performance.now();
  if (remaining > 0) {
    await wait(remaining);
  }

  // Two frames let layout effects (fit-zoom, stored view/scale) settle before unfolding.
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    root.dataset.boot = "revealed";
    boot.remove();
    preloadAlternateFonts();
    return;
  }

  // Flip direction mirrors natural book opening for LTR (EN) vs RTL (FA).
  root.dataset.bootDir = root.dataset.lang === "fa" ? "rtl" : "ltr";
  root.dataset.boot = "flip-out";
  boot.classList.add("is-flipping");
  boot.setAttribute("aria-hidden", "true");

  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await waitForAnimations("boot-tile-flip-out-", TILE_FLIP_FALLBACK_MS);

  // Swap seamlessly at exact 90deg edge-on: tile disappears, sheet unfolds in its place.
  boot.remove();
  root.dataset.boot = "flip-in";

  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await waitForAnimations("lang-flip-in-", SHEET_FLIP_FALLBACK_MS);

  root.dataset.boot = "revealed";
  delete root.dataset.bootDir;
  preloadAlternateFonts();
}
