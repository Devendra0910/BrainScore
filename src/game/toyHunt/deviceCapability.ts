import { MIN_VIEWPORT_BY_GRID_SIZE } from "./config";
import type { DeviceCapability, DeviceType } from "./types";

function detectDeviceType(width: number): DeviceType {
  if (typeof window === "undefined") return "unknown";
  const isTouch =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (!isTouch) return "desktop";
  return width >= 700 ? "tablet" : "mobile";
}

/**
 * Checks whether the viewport can fit the densest grid (maxGridSize, e.g.
 * 11x11 at level 10) with non-overlapping touch targets. Per section 10:
 * "Flag unsupported or unsuitable screen sizes rather than silently
 * compromising assessment quality" — so this returns a clear reason rather
 * than just shrinking cells until they overlap.
 */
export function assessDeviceCapability(maxGridSize: number): DeviceCapability {
  if (typeof window === "undefined") {
    return {
      supported: true,
      reason: null,
      deviceType: "unknown",
      viewportWidthPx: 0,
      viewportHeightPx: 0,
    };
  }

  const viewportWidthPx = window.innerWidth;
  const viewportHeightPx = window.innerHeight;
  const deviceType = detectDeviceType(viewportWidthPx);
  const minDimension = Math.min(viewportWidthPx, viewportHeightPx);
  const requiredMin = MIN_VIEWPORT_BY_GRID_SIZE[maxGridSize] ?? 320;

  if (minDimension < requiredMin) {
    return {
      supported: false,
      reason: `This screen (${viewportWidthPx}x${viewportHeightPx}) is too small to fairly display an ${maxGridSize}x${maxGridSize} grid with comfortable, non-overlapping touch targets. Try a tablet or larger device.`,
      deviceType,
      viewportWidthPx,
      viewportHeightPx,
    };
  }

  return {
    supported: true,
    reason: null,
    deviceType,
    viewportWidthPx,
    viewportHeightPx,
  };
}
