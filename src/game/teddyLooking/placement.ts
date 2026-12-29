/** Pure geometry helpers for arranging toys (and bears) around the scene.
 * Screen convention throughout: 0deg = right, 90deg = down, increasing clockwise
 * (standard atan2/cos/sin on a y-down canvas). */

export interface Point {
  x: number;
  y: number;
}

export interface RingPosition extends Point {
  angleDeg: number;
}

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Normalises an angle to [0, 360). */
export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Smallest absolute difference between two angles, accounting for wraparound. */
export function circularDiffDeg(a: number, b: number): number {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return Math.min(diff, 360 - diff);
}

/** The angle (degrees, screen convention) from one point to another. */
export function angleBetween(from: Point, to: Point): number {
  return toDeg(Math.atan2(to.y - from.y, to.x - from.x));
}

/**
 * Evenly distributes `count` positions around an ellipse centred on `center`.
 * Matches the spec's formula exactly:
 *   angleStep = (2*PI) / numberOfObjects
 *   angle = startAngle + index * angleStep
 *   x = centerX + radiusX * cos(angle)
 *   y = centerY + radiusY * sin(angle)
 */
export function computeRingPositions(
  center: Point,
  radiusX: number,
  radiusY: number,
  count: number,
  startAngleDeg: number,
): RingPosition[] {
  const angleStep = 360 / count;
  return Array.from({ length: count }, (_, index) => {
    const angleDeg = normalizeDeg(startAngleDeg + index * angleStep);
    const angle = toRad(angleDeg);
    return {
      angleDeg,
      x: center.x + radiusX * Math.cos(angle),
      y: center.y + radiusY * Math.sin(angle),
    };
  });
}

/**
 * Finds the index of the item whose angle (measured from `fromPoint` to each
 * item's own position) is closest to `targetAngleDeg`. This is the generic
 * "what is this gaze actually pointing at" resolver — used both to validate
 * generated questions are unambiguous and, for multi-character levels, to
 * compute each bear's own gaze independently of the toy ring's centre.
 */
export function nearestByAngleFromPoint<T extends Point>(
  fromPoint: Point,
  items: readonly T[],
  targetAngleDeg: number,
): { index: number; item: T; diffDeg: number } {
  let bestIndex = 0;
  let bestDiff = Infinity;
  items.forEach((item, index) => {
    const angle = angleBetween(fromPoint, item);
    const diff = circularDiffDeg(angle, targetAngleDeg);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = index;
    }
  });
  return { index: bestIndex, item: items[bestIndex], diffDeg: bestDiff };
}
