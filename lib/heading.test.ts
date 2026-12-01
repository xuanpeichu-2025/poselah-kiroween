import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  headingDelta,
  headingFromOrientation,
  headingWithinTolerance,
  orientForCamera,
  rollFromOrientation,
  shortestTurn,
  smooth,
  smoothAngle,
  tiltFromBeta,
  withinTolerance,
} from "./heading";

const EPS = 1e-9;
const ang = fc.double({ min: -720, max: 720, noNaN: true });
const alpha = fc.double({ min: 0, max: 360, noNaN: true });
const beta = fc.double({ min: -180, max: 180, noNaN: true });
const gamma = fc.double({ min: -90, max: 90, noNaN: true });
const factor = fc.double({ min: 0, max: 1, noNaN: true });

describe("orientation", () => {
  it("headingFromOrientation is in [0, 360)", () => {
    fc.assert(
      fc.property(alpha, beta, gamma, (a, b, g) => {
        const h = headingFromOrientation(a, b, g);
        return h >= 0 && h < 360;
      }),
    );
  });
  it("flat phone with alpha 0 faces heading 0 when tilted upright", () => {
    expect(headingFromOrientation(0, 90, 0)).toBeCloseTo(0, 6);
    expect(headingFromOrientation(90, 90, 0)).toBeCloseTo(270, 6);
  });
  it("tiltFromBeta = beta - 90", () => {
    expect(tiltFromBeta(90)).toBe(0);
    expect(tiltFromBeta(100)).toBe(10);
  });
  it("rollFromOrientation is in [-90, 90]", () => {
    fc.assert(
      fc.property(beta, gamma, (b, g) => {
        const r = rollFromOrientation(b, g);
        return r >= -90 - EPS && r <= 90 + EPS;
      }),
    );
  });
});

describe("headingDelta / shortestTurn", () => {
  it("is in [-180, 180]", () => {
    fc.assert(
      fc.property(ang, ang, (a, b) => {
        const d = headingDelta(a, b);
        return d >= -180 && d <= 180;
      }),
    );
  });
  it("is 0 when equal", () => {
    fc.assert(
      fc.property(ang, (a) => {
        return (
          Math.abs(headingDelta(a, a)) <= EPS &&
          Math.abs(shortestTurn(a, a)) <= EPS
        );
      }),
    );
  });
  it("359 to 1 is 2", () => {
    expect(headingDelta(359, 1)).toBeCloseTo(2, 9);
  });
});

describe("tolerances", () => {
  it("heading tolerance is circular", () => {
    expect(headingWithinTolerance(359, 1, 2)).toBe(true);
    expect(headingWithinTolerance(359, 1, 1.9)).toBe(false);
  });
  it("plain tolerance", () => {
    expect(withinTolerance(10, 12, 2)).toBe(true);
    expect(withinTolerance(10, 12.1, 2)).toBe(false);
  });
});

describe("orientForCamera", () => {
  it("back is unchanged", () => {
    expect(orientForCamera(100, 5, "back")).toEqual({ heading: 100, tilt: 5 });
  });
  it("front adds 180 and negates tilt", () => {
    expect(orientForCamera(100, 5, "front")).toEqual({ heading: 280, tilt: -5 });
    expect(orientForCamera(270, 5, "front").heading).toBe(90);
  });
  it("front heading stays in [0, 360)", () => {
    fc.assert(
      fc.property(alpha, (h) => {
        const o = orientForCamera(h % 360, 0, "front").heading;
        return o >= 0 && o < 360;
      }),
    );
  });
});

describe("smoothing", () => {
  it("smoothAngle is in [0, 360)", () => {
    fc.assert(
      fc.property(alpha, alpha, factor, (p, n, f) => {
        const r = smoothAngle(p, n, f);
        return r >= 0 && r < 360;
      }),
    );
  });
  it("wraps around: smoothAngle(359, 1, 0.5) ~ 0", () => {
    const r = smoothAngle(359, 1, 0.5);
    expect(Math.min(r, 360 - r)).toBeLessThanOrEqual(EPS);
  });
  it("equal inputs give no change", () => {
    fc.assert(
      fc.property(alpha, factor, (x, f) => {
        const r = smoothAngle(x, x, f);
        const expected = x % 360;
        const diff = Math.abs(r - expected);
        return Math.min(diff, 360 - diff) <= EPS;
      }),
    );
    fc.assert(
      fc.property(ang, factor, (x, f) => Math.abs(smooth(x, x, f) - x) <= EPS),
    );
  });
});
