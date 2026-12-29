import { describe, expect, it } from "vitest";
import { computeGazeAngleDeg, computePupilOffset, deriveHeadOrientation } from "../gaze";

describe("gaze math", () => {
  it("computeGazeAngleDeg points toward the target using screen convention", () => {
    expect(computeGazeAngleDeg({ x: 0, y: 0 }, { x: 10, y: 0 })).toBeCloseTo(0);
    expect(computeGazeAngleDeg({ x: 0, y: 0 }, { x: 0, y: 10 })).toBeCloseTo(90);
  });

  it("computePupilOffset never exceeds the max safe displacement", () => {
    for (const fraction of [0, 0.3, 0.6, 0.85, 1, 1.5, -0.2]) {
      const offset = computePupilOffset({ x: 50, y: 50 }, 37, fraction, 20);
      expect(offset.displacementPx).toBeLessThanOrEqual(20 + 1e-9);
      expect(offset.displacementPx).toBeGreaterThanOrEqual(0);
      const dist = Math.hypot(offset.x - 50, offset.y - 50);
      expect(dist).toBeCloseTo(offset.displacementPx, 5);
    }
  });

  it("computePupilOffset moves the pupil in the direction of the gaze angle", () => {
    const right = computePupilOffset({ x: 0, y: 0 }, 0, 0.85, 10);
    expect(right.x).toBeGreaterThan(0);
    expect(right.y).toBeCloseTo(0, 5);

    const down = computePupilOffset({ x: 0, y: 0 }, 90, 0.85, 10);
    expect(down.y).toBeGreaterThan(0);
    expect(down.x).toBeCloseTo(0, 5);
  });

  it("deriveHeadOrientation agrees in sign with the gaze angle (right=positive yaw, up=positive pitch)", () => {
    const right = deriveHeadOrientation(0);
    expect(right.yaw).toBeCloseTo(1);
    expect(right.pitch).toBeCloseTo(0);

    const left = deriveHeadOrientation(180);
    expect(left.yaw).toBeCloseTo(-1);

    const up = deriveHeadOrientation(-90);
    expect(up.pitch).toBeCloseTo(1);

    const down = deriveHeadOrientation(90);
    expect(down.pitch).toBeCloseTo(-1);
  });

  it("deriveHeadOrientation stays within [-1, 1] for every angle", () => {
    for (let deg = 0; deg < 360; deg += 7) {
      const { yaw, pitch } = deriveHeadOrientation(deg);
      expect(yaw).toBeGreaterThanOrEqual(-1);
      expect(yaw).toBeLessThanOrEqual(1);
      expect(pitch).toBeGreaterThanOrEqual(-1);
      expect(pitch).toBeLessThanOrEqual(1);
    }
  });
});
