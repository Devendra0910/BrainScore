import { describe, expect, it } from "vitest";
import {
  angleBetween,
  circularDiffDeg,
  computeRingPositions,
  nearestByAngleFromPoint,
  normalizeDeg,
} from "../placement";

describe("placement geometry", () => {
  it("normalizeDeg wraps into [0, 360)", () => {
    expect(normalizeDeg(0)).toBe(0);
    expect(normalizeDeg(360)).toBe(0);
    expect(normalizeDeg(-90)).toBe(270);
    expect(normalizeDeg(450)).toBe(90);
  });

  it("circularDiffDeg finds the shortest wraparound distance", () => {
    expect(circularDiffDeg(10, 350)).toBeCloseTo(20);
    expect(circularDiffDeg(0, 180)).toBeCloseTo(180);
    expect(circularDiffDeg(90, 90)).toBe(0);
  });

  it("computeRingPositions places items at equal angular steps starting from startAngle", () => {
    const positions = computeRingPositions({ x: 500, y: 500 }, 300, 300, 4, -90);
    expect(positions).toHaveLength(4);
    expect(positions[0].angleDeg).toBeCloseTo(270); // -90 normalised
    expect(positions[1].angleDeg).toBeCloseTo(0);
    expect(positions[2].angleDeg).toBeCloseTo(90);
    expect(positions[3].angleDeg).toBeCloseTo(180);
    // -90deg (up, screen convention) should be above centre (smaller y), same x.
    expect(positions[0].x).toBeCloseTo(500);
    expect(positions[0].y).toBeLessThan(500);
  });

  it("computeRingPositions spaces all items equally and keeps them on the ellipse", () => {
    for (const count of [2, 4, 5, 6, 8]) {
      const positions = computeRingPositions({ x: 0, y: 0 }, 100, 100, count, 0);
      expect(positions).toHaveLength(count);
      for (const p of positions) {
        const r = Math.sqrt(p.x * p.x + p.y * p.y);
        expect(r).toBeCloseTo(100, 5);
      }
    }
  });

  it("angleBetween matches atan2 screen convention (right=0, down=90)", () => {
    expect(angleBetween({ x: 0, y: 0 }, { x: 10, y: 0 })).toBeCloseTo(0);
    expect(angleBetween({ x: 0, y: 0 }, { x: 0, y: 10 })).toBeCloseTo(90);
    expect(angleBetween({ x: 0, y: 0 }, { x: -10, y: 0 })).toBeCloseTo(180);
    expect(angleBetween({ x: 0, y: 0 }, { x: 0, y: -10 })).toBeCloseTo(-90);
  });

  it("nearestByAngleFromPoint resolves the correct item among many, from an off-centre vantage point", () => {
    const toys = computeRingPositions({ x: 500, y: 500 }, 380, 380, 8, -90);
    // A bear positioned away from the ring centre still resolves correctly
    // when asked "which toy lies along this exact gaze angle from me".
    const bearPos = { x: 300, y: 500 };
    const targetIndex = 5;
    const trueAngle = angleBetween(bearPos, toys[targetIndex]);
    const result = nearestByAngleFromPoint(bearPos, toys, trueAngle);
    expect(result.index).toBe(targetIndex);
    expect(result.diffDeg).toBeCloseTo(0, 5);
  });

  it("nearestByAngleFromPoint never resolves to a different toy when 8 toys are evenly spaced", () => {
    const toys = computeRingPositions({ x: 500, y: 500 }, 380, 380, 8, -90);
    for (let i = 0; i < toys.length; i++) {
      const angle = angleBetween({ x: 500, y: 500 }, toys[i]);
      const result = nearestByAngleFromPoint({ x: 500, y: 500 }, toys, angle);
      expect(result.index).toBe(i);
    }
  });
});
