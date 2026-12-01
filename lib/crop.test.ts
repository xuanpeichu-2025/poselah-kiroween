import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { coverCrop } from "./crop";

const EPS = 1e-6;
const dim = fc.double({ min: 1, max: 8000, noNaN: true });
const asp = fc.double({ min: 0.2, max: 5, noNaN: true });

describe("coverCrop", () => {
  it("stays inside the source", () => {
    fc.assert(
      fc.property(dim, dim, asp, (w, h, a) => {
        const c = coverCrop(w, h, a);
        return (
          c.sx >= -EPS && c.sy >= -EPS &&
          c.sx + c.sw <= w + EPS && c.sy + c.sh <= h + EPS
        );
      }),
    );
  });
  it("has the target aspect and is centered", () => {
    fc.assert(
      fc.property(dim, dim, asp, (w, h, a) => {
        const c = coverCrop(w, h, a);
        return (
          Math.abs(c.sw / c.sh - a) <= 1e-6 * Math.max(1, a) &&
          Math.abs(c.sx * 2 + c.sw - w) <= EPS &&
          Math.abs(c.sy * 2 + c.sh - h) <= EPS
        );
      }),
    );
  });
  it("crops 1920x1080 to a 9:16 portrait", () => {
    const c = coverCrop(1920, 1080, 9 / 16);
    expect(c.sh).toBe(1080);
    expect(c.sw).toBeCloseTo(607.5, 6);
    expect(c.sx).toBeCloseTo(656.25, 6);
    expect(c.sy).toBe(0);
  });
  it("returns the full source for equal aspect", () => {
    expect(coverCrop(1000, 500, 2)).toEqual({ sx: 0, sy: 0, sw: 1000, sh: 500 });
  });
});
