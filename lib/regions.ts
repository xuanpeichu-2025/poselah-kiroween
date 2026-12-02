// Region masks as pixel index lists (index = y * width + x). Pure functions.
export interface Regions {
  outer: number[];
  center: number[];
  faceLeft: number[];
  faceRight: number[];
  faceOutside: number[];
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Pixels within `fraction` of the frame width/height from any edge. */
export function outerStrips(
  width: number,
  height: number,
  fraction: number,
): number[] {
  const f = clamp01(fraction);
  const mx = Math.floor(width * f);
  const my = Math.floor(height * f);
  const out: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < mx || x >= width - mx || y < my || y >= height - my) {
        out.push(y * width + x);
      }
    }
  }
  return out;
}
/** Centered rectangle covering `fraction` of each dimension. */
export function centerRect(
  width: number,
  height: number,
  fraction: number,
): number[] {
  const f = clamp01(fraction);
  const x0 = Math.floor((width * (1 - f)) / 2);
  const x1 = Math.ceil((width * (1 + f)) / 2);
  const y0 = Math.floor((height * (1 - f)) / 2);
  const y1 = Math.ceil((height * (1 + f)) / 2);
  const out: number[] = [];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) out.push(y * width + x);
  }
  return out;
}
export const FACE_OVAL = { cx: 0.5, cy: 0.42, rx: 0.22, ry: 0.2 };
/** Oval split into left and right halves, plus everything outside it. */
export function ovalMask(
  width: number,
  height: number,
  oval = FACE_OVAL,
): { left: number[]; right: number[]; outside: number[] } {
  const left: number[] = [];
  const right: number[] = [];
  const outside: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = ((x + 0.5) / width - oval.cx) / oval.rx;
      const dy = ((y + 0.5) / height - oval.cy) / oval.ry;
      const i = y * width + x;
      if (dx * dx + dy * dy <= 1) (dx < 0 ? left : right).push(i);
      else outside.push(i);
    }
  }
  return { left, right, outside };
}
export function buildRegions(
  width: number,
  height: number,
  opts: { outerStripFraction: number; centerFraction?: number },
): Regions {
  const o = ovalMask(width, height);
  return {
    outer: outerStrips(width, height, opts.outerStripFraction),
    center: centerRect(width, height, opts.centerFraction ?? 0.3),
    faceLeft: o.left,
    faceRight: o.right,
    faceOutside: o.outside,
  };
}
