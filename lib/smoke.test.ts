import fc from "fast-check";
import { describe, expect, it } from "vitest";

describe("test harness", () => {
  it("runs a property test", () => {
    fc.assert(fc.property(fc.integer(), (n) => n + 0 === n));
    expect(true).toBe(true);
  });
});
