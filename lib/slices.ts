export const SLICE_COUNT = 12;
export const SLICE_DEG = 360 / SLICE_COUNT;
export const COMPLETE_AT = 11;
export const STOP_AT = 3;

/** Maps a heading in degrees to a slice index 0..11. */
export function sliceIndex(heading: number): number {
  const h = ((heading % 360) + 360) % 360;
  return Math.min(SLICE_COUNT - 1, Math.floor(h / SLICE_DEG));
}

/** Center heading of slice i, in degrees. */
export function sliceCenter(i: number): number {
  return i * SLICE_DEG + SLICE_DEG / 2;
}

/** Immutable record of 12 booleans. */
export type Coverage = readonly boolean[];

export function createCoverage(): Coverage {
  return Array.from({ length: SLICE_COUNT }, () => false);
}

export function markSlice(cov: Coverage, i: number): Coverage {
  if (i < 0 || i >= SLICE_COUNT || cov[i]) return cov;
  const next = cov.slice();
  next[i] = true;
  return next;
}

export function coveredCount(cov: Coverage): number {
  return cov.filter(Boolean).length;
}

export function isComplete(cov: Coverage): boolean {
  return coveredCount(cov) >= COMPLETE_AT;
}

export function canStop(cov: Coverage): boolean {
  return coveredCount(cov) >= STOP_AT;
}
