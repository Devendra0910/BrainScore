import { describe, expect, it } from "vitest";
import { allSlotPositions, slotPosition } from "../engine/layout";

describe("slotPosition", () => {
  it("places a 1x2 row's two slots at 25% and 75%", () => {
    expect(slotPosition(0, { rows: 1, cols: 2 })).toEqual({ xPct: 25, yPct: 50 });
    expect(slotPosition(1, { rows: 1, cols: 2 })).toEqual({ xPct: 75, yPct: 50 });
  });

  it("places a 2x2 grid's four slots at the four quadrant centers", () => {
    const layout = { rows: 2, cols: 2 };
    expect(slotPosition(0, layout)).toEqual({ xPct: 25, yPct: 25 });
    expect(slotPosition(1, layout)).toEqual({ xPct: 75, yPct: 25 });
    expect(slotPosition(2, layout)).toEqual({ xPct: 25, yPct: 75 });
    expect(slotPosition(3, layout)).toEqual({ xPct: 75, yPct: 75 });
  });

  it("places a 3x3 grid's center slot (index 4) at the exact center", () => {
    expect(slotPosition(4, { rows: 3, cols: 3 })).toEqual({ xPct: 50, yPct: 50 });
  });

  it("allSlotPositions returns exactly rows*cols distinct points", () => {
    const positions = allSlotPositions({ rows: 3, cols: 3 });
    expect(positions).toHaveLength(9);
    const unique = new Set(positions.map((p) => `${p.xPct},${p.yPct}`));
    expect(unique.size).toBe(9);
  });
});
