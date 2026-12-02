import type { Regions } from "./regions";
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
export interface FrameMetrics {
  meanLuma: number;
  contrast: number;
  blownFraction: number;
  outerEdgeDetail: number;
  faceLuma: number;
  leftLuma: number;
  rightLuma: number;
  faceBlownFraction: number;
  /** Selfie: outside the oval. Spooky: outer strips. */
  bgLuma: number;
  selfieBgLuma: number;
  subjectLuma: number;
}
const EPS = 1e-6;
export const DEFAULT_BLOWN_THRESHOLD = 0.96;
function lumaPlane(p: Pixels): Float64Array {
  const n = p.width * p.height;
  const L = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    L[i] =
      (0.299 * p.data[o] + 0.587 * p.data[o + 1] + 0.114 * p.data[o + 2]) / 255;
  }
  return L;
}
function mean(L: Float64Array, idx: number[]): number {
  if (idx.length === 0) return 0;
  let s = 0;
  for (const i of idx) s += L[i];
  return s / idx.length;
}
function blown(L: Float64Array, idx: number[] | null, t: number): number {
  const n = idx ? idx.length : L.length;
  if (n === 0) return 0;
  let c = 0;
  if (idx) for (const i of idx) c += L[i] > t ? 1 : 0;
  else for (let i = 0; i < L.length; i++) c += L[i] > t ? 1 : 0;
  return c / n;
}
export function computeMetrics(
  p: Pixels,
  r: Regions,
  blownThreshold = DEFAULT_BLOWN_THRESHOLD,
): FrameMetrics {
  const { width: w, height: h } = p;
  const L = lumaPlane(p);
  const n = L.length;
  let meanLuma = 0;
  for (let i = 0; i < n; i++) meanLuma += L[i];
  meanLuma = n > 0 ? meanLuma / n : 0;
  let v = 0;
  for (let i = 0; i < n; i++) v += (L[i] - meanLuma) ** 2;
  const contrast = n > 0 ? Math.sqrt(v / n) : 0;
  let edge = 0;
  for (const i of r.outer) {
    const x = i % w;
    const y = (i - x) / w;
    const gx = x + 1 < w ? L[i + 1] - L[i] : 0;
    const gy = y + 1 < h ? L[i + w] - L[i] : 0;
    edge += Math.hypot(gx, gy);
  }
  const outerEdgeDetail = r.outer.length ? edge / r.outer.length : 0;
  const face = r.faceLeft.concat(r.faceRight);
  const outerLuma = mean(L, r.outer);
  return {
    meanLuma,
    contrast,
    blownFraction: blown(L, null, blownThreshold),
    outerEdgeDetail,
    faceLuma: mean(L, face),
    leftLuma: mean(L, r.faceLeft),
    rightLuma: mean(L, r.faceRight),
    faceBlownFraction: blown(L, face, blownThreshold),
    bgLuma: outerLuma,
    selfieBgLuma: mean(L, r.faceOutside),
    subjectLuma: mean(L, r.center),
  };
}
export { EPS };
