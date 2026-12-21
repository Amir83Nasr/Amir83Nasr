import type { Language } from "./i18n";

const FLIP_OUT_FALLBACK_MS = 480;
const FLIP_IN_FALLBACK_MS = 820;
const FONT_WAIT_MS = 700;

let flipping = false;
let preloaded = false;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function nextFrames(count = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (remaining: number) => {
      if (remaining <= 0) {
        resolve();
        return;
      }
      requestAnimationFrame(() => step(remaining - 1));
    };
    step(count);
  });
}

function waitForFonts(timeoutMs: number): Promise<void> {
  if (!("fonts" in document) || !document.fonts) return Promise.resolve();
  return Promise.race([
    document.fonts.ready.then(() => undefined).catch(() => undefined),
    wait(timeoutMs),
  ]);
}

function waitForCardAnimations(animationPrefix: string, fallbackMs: number): Promise<void> {
  const animations = document
    .getAnimations()
    .filter(
      (anim) => anim instanceof CSSAnimation && anim.animationName.startsWith(animationPrefix),
    );
  if (!animations.length) return wait(fallbackMs);
  return Promise.race([
    Promise.allSettled(animations.map((anim) => anim.finished)).then(() => undefined),
    wait(fallbackMs),
  ]);
}

/**
 * Quietly warms the opposite locale's fonts after initial boot settles so the
 * first language flip turns immediately at 90deg without pausing for downloads.
 */
export function preloadAlternateFonts(): void {
  if (preloaded || !("fonts" in document) || !document.fonts) return;
  preloaded = true;

  const load = () => {
    const lang = document.documentElement.dataset.lang;
    const families =
      lang === "fa"
        ? ['400 16px "Jaro"']
        : [
            '400 16px "IRANYekanX"',
            '500 16px "IRANYekanX"',
            '600 16px "IRANYekanX"',
            '700 16px "IRANYekanX"',
            '800 16px "IRANYekanX"',
            '900 16px "IRANYekanX"',
          ];
    for (const font of families) {
      document.fonts.load(font).catch(() => undefined);
    }
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(load, { timeout: 2500 });
  } else {
    setTimeout(load, 800);
  }
}

/**
 * Flips the A4 resume sheets in 3D when switching between English (LTR) and
 * Persian (RTL). Waits for the actual flip-out CSS animation to reach ±90deg
 * before swapping locale, direction and fonts, so there is never a visible
 * text snap or font flash.
 */
export async function runLanguageFlip(nextLang: Language, swap: () => void): Promise<void> {
  if (flipping) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    swap();
    return;
  }

  flipping = true;
  const root = document.documentElement;
  const direction = nextLang === "fa" ? "to-fa" : "to-en";

  // Clear any stale hover tilt so sheets start flipping straight from their scroll plane.
  document.querySelectorAll<HTMLElement>(".page-card[data-hover]").forEach((el) => {
    el.removeAttribute("data-hover");
    el.style.removeProperty("--tilt-x");
    el.style.removeProperty("--tilt-y");
  });

  try {
    root.dataset.flipDir = direction;
    root.dataset.langFlip = "out";

    await nextFrames(1);
    await waitForCardAnimations("lang-flip-out-", FLIP_OUT_FALLBACK_MS);

    // Swap invisibly while every sheet is edge-on at ±90deg.
    swap();

    // Let React commit the new locale, direction and font-family, then ensure fonts are ready.
    await nextFrames(2);
    await waitForFonts(FONT_WAIT_MS);

    root.dataset.langFlip = "in";
    await nextFrames(1);
    await waitForCardAnimations("lang-flip-in-", FLIP_IN_FALLBACK_MS);
  } finally {
    delete root.dataset.langFlip;
    delete root.dataset.flipDir;
    flipping = false;
  }
}
