import { describe, expect, it } from "vitest";
import { computeMetrics } from "./metrics";
import { buildRegions } from "./regions";
import { scoreSlice, type ScoreProfile } from "./scoring";
const profiles: ScoreProfile[] = ["back", "selfie", "spooky"];
describe("scoreSlice", () => {
  for (const v of [0, 255]) {
    it(`is finite and in [0,1] for solid ${v}`, () => {
      const data = new Uint8ClampedArray(16 * 16 * 4).fill(v);
      const m = computeMetrics(
        { width: 16, height: 16, data },
        buildRegions(16, 16, { outerStripFraction: 0.15 }),
      );
      for (const p of profiles) {
        const s = scoreSlice(m, p);
        expect(Number.isFinite(s)).toBe(true);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(1);
      }
    });
  }
  it("prefers mid exposure over black for back", () => {
    const mk = (v: number) => {
      const data = new Uint8ClampedArray(16 * 16 * 4).fill(v);
      return computeMetrics(
        { width: 16, height: 16, data },
        buildRegions(16, 16, { outerStripFraction: 0.15 }),
      );
    };
    expect(scoreSlice(mk(128), "back")).toBeGreaterThan(scoreSlice(mk(0), "back"));
  });
});
