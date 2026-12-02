export type OutlineId =
  | "fullBody"
  | "fullBodyHip"
  | "halfBody"
  | "halfBodyLean"
  | "selfie"
  | "selfieTilt"
  | "spooky"
  | "spookyLow";

/** Static outline in a 100 x 100 box. Placeholder geometry, tune on device. */
export interface Outline {
  id: OutlineId;
  head: { cx: number; cy: number; r: number };
  body: string;
  oval?: { cx: number; cy: number; rx: number; ry: number };
}

/** Fraction of the viewport height reserved at the bottom for controls. */
export const SAFE_BOTTOM = 0.18;

const FULL =
  "M42 21 L58 21 L66 26 L68 52 L62 52 L61 40 L60 58 L62 96 L53 96 L50 66 L47 96 L38 96 L40 58 L39 40 L38 52 L32 52 L34 26 Z";
const FULL_HIP =
  "M42 21 L58 21 L66 26 L72 44 L64 50 L61 40 L60 58 L62 96 L53 96 L50 66 L47 96 L38 96 L40 58 L39 40 L38 52 L32 52 L34 26 Z";
const HALF =
  "M36 30 L64 30 L78 38 L82 100 L18 100 L22 38 Z";
const HALF_LEAN =
  "M40 30 L68 30 L82 40 L86 100 L24 100 L28 42 Z";

export const OUTLINES: Record<OutlineId, Outline> = {
  fullBody: { id: "fullBody", head: { cx: 50, cy: 12, r: 7 }, body: FULL },
  fullBodyHip: { id: "fullBodyHip", head: { cx: 50, cy: 12, r: 7 }, body: FULL_HIP },
  halfBody: { id: "halfBody", head: { cx: 50, cy: 18, r: 10 }, body: HALF },
  halfBodyLean: { id: "halfBodyLean", head: { cx: 54, cy: 18, r: 10 }, body: HALF_LEAN },
  selfie: {
    id: "selfie",
    head: { cx: 50, cy: 40, r: 0 },
    body: "M20 100 L24 78 L40 70 L60 70 L76 78 L80 100 Z",
    oval: { cx: 50, cy: 42, rx: 20, ry: 27 },
  },
  selfieTilt: {
    id: "selfieTilt",
    head: { cx: 50, cy: 40, r: 0 },
    body: "M24 100 L28 78 L44 70 L64 70 L80 78 L84 100 Z",
    oval: { cx: 54, cy: 42, rx: 20, ry: 27 },
  },
  spooky: { id: "spooky", head: { cx: 50, cy: 12, r: 7 }, body: FULL },
  spookyLow: { id: "spookyLow", head: { cx: 50, cy: 16, r: 8 }, body: FULL_HIP },
};
