import type { Language } from "./i18n";

const FLIP_OUT_FALLBACK_MS = 480;
const FLIP_IN_FALLBACK_MS = 820;
const FONT_WAIT_MS = 2500;
const FA_WEIGHTS = [400, 500, 600, 700, 800, 900] as const;

let flipping = false;
let preloaded = false;
const localeFontPromises = new Map<Language, Promise<void>>();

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

function hasEmbeddedPersianFonts(): boolean {
  if (!("fonts" in document) || !document.fonts) return false;
  for (const face of document.fonts) {
    if (face.family.replaceAll('"', "") === "IRANYekanX Embedded" && face.status === "loaded") {
      return true;
    }
  }
  return false;
}

/**
 * Loads all font faces required by the target locale and caches the in-flight
 * promise so hover warming, post-boot preloading, and flips share one request.
 */
export function ensureLocaleFonts(lang: Language): Promise<void> {
  if (!("fonts" in document) || !document.fonts) return Promise.resolve();

  // Prerendered /fa/ pages already inline all Persian weights as data URIs.
  if (lang === "fa" && hasEmbeddedPersianFonts()) return Promise.resolve();

  const existing = localeFontPromises.get(lang);
  if (existing) return existing;

  const descriptors =
    lang === "fa" ? FA_WEIGHTS.map((weight) => `${weight} 16px "IRANYekanX"`) : ['400 16px "Jaro"'];

  const promise = Promise.allSettled(
    descriptors.map((descriptor) => document.fonts.load(descriptor)),
  ).then(() => undefined);

  localeFontPromises.set(lang, promise);
  return promise;
}

/** Starts fetching a locale's fonts ahead of time (e.g. on toggle hover/focus). */
export function warmLocaleFonts(lang: Language): void {
  void ensureLocaleFonts(lang);
}

/**
 * Quietly warms the opposite locale's fonts right after initial boot settles so the
 * first language flip turns immediately at 90deg without pausing for downloads.
 */
export function preloadAlternateFonts(): void {
  if (preloaded || !("fonts" in document) || !document.fonts) return;
  preloaded = true;

  const nextLang: Language = document.documentElement.dataset.lang === "fa" ? "en" : "fa";
  window.setTimeout(() => {
    void ensureLocaleFonts(nextLang);
  }, 0);
}

/**
 * Flips the A4 resume sheets in 3D when switching between English (LTR) and
 * Persian (RTL). Starts loading the target locale's fonts as soon as the flip
 * begins, and waits for both the CSS flip-out animation and the font faces to
 * settle before unfolding, so there is never a visible text snap or font flash.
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

  // Start fetching target fonts immediately so download overlaps the flip-out animation.
  const fontsPromise = ensureLocaleFonts(nextLang);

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

    // Let React commit the new locale, direction and font tokens before checking readiness.
    await nextFrames(2);
    await Promise.race([fontsPromise, wait(FONT_WAIT_MS)]);
    await waitForFonts(400);

    root.dataset.langFlip = "in";
    await nextFrames(1);
    await waitForCardAnimations("lang-flip-in-", FLIP_IN_FALLBACK_MS);
  } finally {
    delete root.dataset.langFlip;
    delete root.dataset.flipDir;
    flipping = false;
  }
}
