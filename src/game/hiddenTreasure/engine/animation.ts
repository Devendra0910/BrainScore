import type { SlotPoint } from "./layout";

/** Ease-in-out cubic — gentle acceleration/deceleration so the swap reads as
 * a deliberate, trackable movement rather than a linear slide. */
export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - (-2 * clamped + 2) ** 3 / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function quadraticBezier(p0: SlotPoint, p1: SlotPoint, p2: SlotPoint, t: number): SlotPoint {
  const mt = 1 - t;
  return {
    xPct: mt * mt * p0.xPct + 2 * mt * t * p1.xPct + t * t * p2.xPct,
    yPct: mt * mt * p0.yPct + 2 * mt * t * p1.yPct + t * t * p2.yPct,
  };
}

/**
 * Computes a curved control point offset perpendicular to the A->B line, so
 * two chests swapping positions arc to *opposite* sides of that line and
 * never collide at the midpoint (spec section 5: "no unintended overlap
 * between moving chests"). The amplitude is capped so the arc never sweeps
 * far enough to pass over an unrelated stationary chest.
 */
function arcControlPoints(a: SlotPoint, b: SlotPoint): { control: SlotPoint; mirrored: SlotPoint } {
  const mid: SlotPoint = { xPct: lerp(a.xPct, b.xPct, 0.5), yPct: lerp(a.yPct, b.yPct, 0.5) };
  const dx = b.xPct - a.xPct;
  const dy = b.yPct - a.yPct;
  const distance = Math.hypot(dx, dy) || 1;
  const amplitude = Math.min(distance * 0.3, 16);
  // Perpendicular unit vector to (dx, dy).
  const px = -dy / distance;
  const py = dx / distance;

  return {
    control: { xPct: mid.xPct + px * amplitude, yPct: mid.yPct + py * amplitude },
    mirrored: { xPct: mid.xPct - px * amplitude, yPct: mid.yPct - py * amplitude },
  };
}

export interface SwapFramePositions {
  /** Current position of the chest that started the swap at slotA. */
  fromA: SlotPoint;
  /** Current position of the chest that started the swap at slotB. */
  fromB: SlotPoint;
}

/**
 * Given the two resting positions being exchanged and a progress value
 * `t` in [0, 1], returns both chests' current interpolated position along
 * opposing arcs — eased, and guaranteed to reach their destinations exactly
 * together at t = 1 (spec section 5: "both chests must arrive at their
 * destination simultaneously").
 */
export function computeSwapFrame(posA: SlotPoint, posB: SlotPoint, t: number): SwapFramePositions {
  const eased = easeInOutCubic(t);
  const { control, mirrored } = arcControlPoints(posA, posB);
  return {
    fromA: quadraticBezier(posA, control, posB, eased),
    fromB: quadraticBezier(posB, mirrored, posA, eased),
  };
}
