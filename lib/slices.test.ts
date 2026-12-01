import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  SLICE_COUNT,
  canStop,
  coveredCount,
  createCoverage,
  isComplete,
  markSlice,
  sliceCenter,
  sliceIndex,
} from "./slices";

describe("sliceIndex", () => {
  it("is always an integer in 0..11", () => {
    fc.assert(
      fc.property(fc.double({ min: -1e4, max: 1e4, noNaN: true }), (h) => {
        const i = sliceIndex(h);
        return Number.isInteger(i) && i >= 0 && i <= 11;
      }),
    );
  });
  it("maps known headings", () => {
    expect(sliceIndex(0)).toBe(0);
    expect(sliceIndex(29.9)).toBe(0);
    expect(sliceIndex(30)).toBe(1);
    expect(sliceIndex(359.9)).toBe(11);
    expect(sliceIndex(-1)).toBe(11);
  });
  it("center maps back to its slice", () => {
    for (let i = 0; i < SLICE_COUNT; i++) expect(sliceIndex(sliceCenter(i))).toBe(i);
  });
});

describe("Coverage", () => {
  it("starts empty and cannot stop", () => {
    const c = createCoverage();
    expect(coveredCount(c)).toBe(0);
    expect(canStop(c)).toBe(false);
    expect(isComplete(c)).toBe(false);
  });
  it("canStop at 3, complete at 11", () => {
    let c = createCoverage();
    for (let i = 0; i < 11; i++) {
      c = markSlice(c, i);
      expect(canStop(c)).toBe(i + 1 >= 3);
      expect(isComplete(c)).toBe(i + 1 >= 11);
    }
  });
  it("marking is idempotent and does not mutate", () => {
    const c = createCoverage();
    const a = markSlice(c, 2);
    expect(coveredCount(c)).toBe(0);
    expect(coveredCount(markSlice(a, 2))).toBe(1);
  });
});
