// Pure orientation and angular math. All public functions take degrees.

export const ROLL_SIGN = 1;

export type CameraFacing = "front" | "back";

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Direction the back of the phone points, in [0, 360). */
export function headingFromOrientation(
  alpha: number,
  beta: number,
  gamma: number,
): number {
  const a = toRad(alpha);
  const b = toRad(beta);
  const g = toRad(gamma);
  const rA = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
  const rB = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
  const h = (toDeg(Math.atan2(rA, rB)) + 360) % 360;
  // Guard float edge: (-tiny + 360) % 360 can equal 360 after rounding.
  return h >= 360 ? 0 : h;
}

/** Positive means the camera looks up. */
export function tiltFromBeta(beta: number): number {
  return beta - 90;
}

/** Roll in [-90, 90]. */
export function rollFromOrientation(beta: number, gamma: number): number {
  const b = toRad(beta);
  const g = toRad(gamma);
  return ROLL_SIGN * toDeg(Math.asin(clamp(-Math.sin(g) * Math.cos(b), -1, 1)));
}

/** Shortest signed difference from `from` to `to`, in [-180, 180]. */
export function headingDelta(from: number, to: number): number {
  const d = (((to - from) % 360) + 540) % 360 - 180;
  return d === -180 ? 180 : d;
}

export function shortestTurn(from: number, to: number): number {
  return headingDelta(from, to);
}

export function headingWithinTolerance(
  value: number,
  target: number,
  tol: number,
): boolean {
  return Math.abs(headingDelta(value, target)) <= tol;
}

export function withinTolerance(
  value: number,
  target: number,
  tol: number,
): boolean {
  return Math.abs(value - target) <= tol;
}

/** The front camera faces the opposite way. Mirroring is handled elsewhere. */
export function orientForCamera(
  heading: number,
  tilt: number,
  camera: CameraFacing,
): { heading: number; tilt: number } {
  if (camera === "front") {
    return { heading: (heading + 180) % 360, tilt: -tilt };
  }
  return { heading, tilt };
}

/** Circular low-pass, output in [0, 360). */
export function smoothAngle(prev: number, next: number, factor: number): number {
  const delta = headingDelta(prev, next);
  const r = (((prev + factor * delta) % 360) + 360) % 360;
  return r >= 360 ? 0 : r;
}

/** Linear low-pass for tilt and roll. */
export function smooth(prev: number, next: number, factor: number): number {
  return prev + factor * (next - prev);
}
