import { angleBetween, toRad, type Point } from "./placement";

/** Pure gaze-direction math, independent of any rendering. Matches the
 * spec's formula exactly: pupil = eyeCentre + gazeStrength * (cos, sin)
 * of the angle from the eye to the target, where gazeStrength is expressed
 * as a fraction of the eye socket's maximum safe displacement so the pupil
 * can never render outside the visible socket. */

export function computeGazeAngleDeg(eyeCenter: Point, target: Point): number {
  return angleBetween(eyeCenter, target);
}

export interface PupilOffset extends Point {
  /** The actual pixel displacement applied (<= maxSafeDisplacementPx). */
  displacementPx: number;
}

export function computePupilOffset(
  eyeCenter: Point,
  gazeAngleDeg: number,
  gazeStrengthFraction: number,
  maxSafeDisplacementPx: number,
): PupilOffset {
  const clampedFraction = Math.max(0, Math.min(1, gazeStrengthFraction));
  const displacementPx = clampedFraction * maxSafeDisplacementPx;
  const angle = toRad(gazeAngleDeg);
  return {
    x: eyeCenter.x + displacementPx * Math.cos(angle),
    y: eyeCenter.y + displacementPx * Math.sin(angle),
    displacementPx,
  };
}

export interface HeadOrientation {
  /** -1 (fully left) .. 1 (fully right). */
  yaw: number;
  /** -1 (fully down) .. 1 (fully up). */
  pitch: number;
}

/** Derives an illustrated head-turn intensity from the same gaze angle used
 * for the pupils, so head orientation and eye direction always agree. */
export function deriveHeadOrientation(gazeAngleDeg: number, intensity = 1): HeadOrientation {
  const angle = toRad(gazeAngleDeg);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  return {
    yaw: clamp(Math.cos(angle) * intensity),
    // Screen y grows downward, so a positive sin (pointing down) must map to
    // a negative pitch ("looking down") for pitch's up-positive convention.
    pitch: clamp(-Math.sin(angle) * intensity),
  };
}
