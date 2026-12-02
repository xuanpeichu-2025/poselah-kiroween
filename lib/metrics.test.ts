import { describe, expect, it } from "vitest";
import { computeMetrics, type Pixels } from "./metrics";
import { buildRegions, centerRect, outerStrips, ovalMask } from "./regions";
function solid(w: number, h: number, v: number): Pixels {
  const data = new Uint8ClampedArray(w * h * 4).fill(v);
  return { width: w, height: h, data };
}
const regions = (w: number, h: number) =>
  buildRegions(w, h, { outerStripFraction: 0.15 });
describe("regions", () => {
  it("outer strips and center do not overlap on a 10x10 frame", () => {
    const o = new Set(outerStrips(10, 10, 0.2));
    expect(centerRect(10, 10, 0.4).some((i) => o.has(i))).toBe(false);
  });
  it("oval partitions the frame", () => {
    const m = ovalMask(20, 20);
    expect(m.left.length + m.right.length + m.outside.length).toBe(400);
    expect(m.left.length).toBeGreaterThan(0);
  });
});
describe("computeMetrics", () => {
  it("is finite for all-black", () => {
    const m = computeMetrics(solid(16, 16, 0), regions(16, 16));
    for (const v of Object.values(m)) expect(Number.isFinite(v)).toBe(true);
    expect(m.meanLuma).toBe(0);
    expect(m.blownFraction).toBe(0);
  });
  it("is finite for all-white", () => {
    const m = computeMetrics(solid(16, 16, 255), regions(16, 16));
    for (const v of Object.values(m)) expect(Number.isFinite(v)).toBe(true);
    expect(m.meanLuma).toBeCloseTo(1, 6);
    expect(m.blownFraction).toBe(1);
    expect(m.contrast).toBeCloseTo(0, 6);
  });
  it("uses the luma formula", () => {
    const p = solid(4, 4, 0);
    for (let i = 0; i < 16; i++) {
      p.data[i * 4] = 255;
      p.data[i * 4 + 3] = 255;
    }
    expect(computeMetrics(p, regions(4, 4)).meanLuma).toBeCloseTo(0.299, 6);
  });
});
