import { describe, expect, it } from "vitest";
import { MODE_ORDER } from "./modes";
import { MAX_POSES_PER_MODE, POSES, defaultPoseId, isValidPoseId } from "./poses";
import { OUTLINES } from "./outline";

describe("poses", () => {
  it("has 1..6 poses per mode with known outlines and unique ids", () => {
    for (const m of MODE_ORDER) {
      expect(POSES[m].length).toBeGreaterThan(0);
      expect(POSES[m].length).toBeLessThanOrEqual(MAX_POSES_PER_MODE);
      const ids = POSES[m].map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const p of POSES[m]) expect(OUTLINES[p.outline]).toBeDefined();
    }
  });
  it("isValidPoseId accepts only ids in the mode library", () => {
    for (const m of MODE_ORDER) {
      expect(isValidPoseId(m, defaultPoseId(m))).toBe(true);
    }
    expect(isValidPoseId("fullBody", "selfie_center")).toBe(false);
    expect(isValidPoseId("fullBody", "nope")).toBe(false);
    expect(isValidPoseId("fullBody", 3)).toBe(false);
    expect(isValidPoseId("fullBody", "toString")).toBe(false);
  });
});
