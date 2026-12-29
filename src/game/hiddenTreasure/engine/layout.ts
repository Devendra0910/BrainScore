import type { GridLayout } from "../types";

export interface SlotPoint {
  xPct: number;
  yPct: number;
}

/** Maps a slot index to its resting position, as a percentage of the grid
 * container's own box — responsive by construction, no pixel measurement
 * needed (spec section 16: "tablet-first responsive layout"). */
export function slotPosition(slot: number, layout: GridLayout): SlotPoint {
  const row = Math.floor(slot / layout.cols);
  const col = slot % layout.cols;
  return {
    xPct: ((col + 0.5) / layout.cols) * 100,
    yPct: ((row + 0.5) / layout.rows) * 100,
  };
}

export function allSlotPositions(layout: GridLayout): SlotPoint[] {
  const count = layout.rows * layout.cols;
  return Array.from({ length: count }, (_, i) => slotPosition(i, layout));
}
