import type { DeviceType } from "./types";
import type { DeviceInfo } from "./usePatternPlanetGame";

export function detectDeviceInfo(): DeviceInfo {
  if (typeof window === "undefined") {
    return { deviceType: "unknown", viewportWidthPx: 0, viewportHeightPx: 0 };
  }
  const width = window.innerWidth;
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const deviceType: DeviceType = !isTouch ? "desktop" : width >= 700 ? "tablet" : "mobile";
  return {
    deviceType,
    viewportWidthPx: width,
    viewportHeightPx: window.innerHeight,
  };
}
