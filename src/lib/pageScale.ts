export const PAGE_SCALE_STORAGE_KEY = "resume-page-scale";
export const PAGE_SCALE_MIN = 0.75;
export const PAGE_SCALE_MAX = 1.25;
export const PAGE_SCALE_STEP = 0.01;

/** Zoom levels where the slider latches with a haptic tick. */
export const PAGE_SCALE_DETENTS = [0.75, 1, 1.25] as const;
export const PAGE_SCALE_SNAP_RADIUS = 0.045;

export function clampPageScale(value: number) {
  return Math.min(PAGE_SCALE_MAX, Math.max(PAGE_SCALE_MIN, value));
}

/** Pull values near a detent onto it, like a magnetic notch. */
export function snapPageScale(value: number) {
  const clamped = clampPageScale(value);
  let nearest = clamped;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const detent of PAGE_SCALE_DETENTS) {
    const distance = Math.abs(clamped - detent);
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = detent;
    }
  }
  return bestDistance <= PAGE_SCALE_SNAP_RADIUS
    ? { value: nearest, detent: nearest }
    : { value: clamped, detent: null };
}

export function getInitialPageScale() {
  if (typeof window === "undefined") return 1;
  try {
    const stored = Number(localStorage.getItem(PAGE_SCALE_STORAGE_KEY));
    if (Number.isFinite(stored) && stored > 0) return clampPageScale(stored);
  } catch {
    // Storage unavailable; fall back to the default scale.
  }
  return 1;
}
