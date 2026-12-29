import { describe, expect, it } from "vitest";
import { computeSwapFrame, easeInOutCubic } from "../engine/animation";

describe("easeInOutCubic", () => {
  it("passes through the standard boundary values", () => {
    expect(easeInOutCubic(0)).toBeCloseTo(0, 5);
    expect(easeInOutCubic(1)).toBeCloseTo(1, 5);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 5);
  });

  it("is monotonically non-decreasing", () => {
    let prev = -Infinity;
    for (let t = 0; t <= 1; t += 0.05) {
      const value = easeInOutCubic(t);
      expect(value).toBeGreaterThanOrEqual(prev);
      prev = value;
    }
  });

  it("clamps outside [0, 1]", () => {
    expect(easeInOutCubic(-1)).toBeCloseTo(0, 5);
    expect(easeInOutCubic(2)).toBeCloseTo(1, 5);
  });
});

describe("computeSwapFrame — spec section 5 guarantees", () => {
  const posA = { xPct: 20, yPct: 50 };
  const posB = { xPct: 80, yPct: 50 };

  it("both chests start exactly at their origin at t=0", () => {
    const frame = computeSwapFrame(posA, posB, 0);
    expect(frame.fromA.xPct).toBeCloseTo(posA.xPct, 5);
    expect(frame.fromA.yPct).toBeCloseTo(posA.yPct, 5);
    expect(frame.fromB.xPct).toBeCloseTo(posB.xPct, 5);
    expect(frame.fromB.yPct).toBeCloseTo(posB.yPct, 5);
  });

  it("both chests arrive at their swapped destination simultaneously at t=1", () => {
    const frame = computeSwapFrame(posA, posB, 1);
    expect(frame.fromA.xPct).toBeCloseTo(posB.xPct, 5);
    expect(frame.fromA.yPct).toBeCloseTo(posB.yPct, 5);
    expect(frame.fromB.xPct).toBeCloseTo(posA.xPct, 5);
    expect(frame.fromB.yPct).toBeCloseTo(posA.yPct, 5);
  });

  it("the two chests arc to opposite sides of the A-B line mid-swap (no overlap)", () => {
    const frame = computeSwapFrame(posA, posB, 0.5);
    // The line A-B is horizontal (constant yPct) — opposing arcs must land
    // on opposite sides of it (one above, one below) at the midpoint.
    const deltaA = frame.fromA.yPct - posA.yPct;
    const deltaB = frame.fromB.yPct - posA.yPct;
    expect(Math.sign(deltaA)).not.toBe(0);
    expect(Math.sign(deltaA)).not.toBe(Math.sign(deltaB));
    // And they must not coincide at the midpoint.
    expect(Math.hypot(frame.fromA.xPct - frame.fromB.xPct, frame.fromA.yPct - frame.fromB.yPct)).toBeGreaterThan(1);
  });

  it("produces a continuous path with no teleportation across many samples", () => {
    let prev = computeSwapFrame(posA, posB, 0).fromA;
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      const frame = computeSwapFrame(posA, posB, t);
      const jump = Math.hypot(frame.fromA.xPct - prev.xPct, frame.fromA.yPct - prev.yPct);
      expect(jump).toBeLessThan(25); // generous bound — no single 5% time-step should cover most of the board
      prev = frame.fromA;
    }
  });
});
