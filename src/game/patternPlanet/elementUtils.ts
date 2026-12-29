import type {
  PromptCell,
  RotationDeg,
  VisualElement,
} from "./types";

export const ROTATION_STEPS: RotationDeg[] = [
  0, 45, 90, 135, 180, 225, 270, 315,
];

/** Compass-style 4-direction cycle used by simple rotation questions (up→right→down→left). */
export const CARDINAL_ROTATIONS: RotationDeg[] = [0, 90, 180, 270];

export function makeElement(partial: Partial<VisualElement>): VisualElement {
  return {
    shape: partial.shape ?? "circle",
    color: partial.color ?? "red",
    rotationDeg: partial.rotationDeg ?? 0,
    size: partial.size ?? "md",
    fill: partial.fill ?? "solid",
    quantity: partial.quantity ?? 1,
    reflected: partial.reflected ?? false,
    marking: partial.marking ?? "none",
  };
}

export function elementsEqual(a: VisualElement, b: VisualElement): boolean {
  return (
    a.shape === b.shape &&
    a.color === b.color &&
    a.rotationDeg === b.rotationDeg &&
    a.size === b.size &&
    a.fill === b.fill &&
    a.quantity === b.quantity &&
    a.reflected === b.reflected &&
    a.marking === b.marking
  );
}

export function elementListsEqual(
  a: readonly VisualElement[],
  b: readonly VisualElement[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every((el, i) => elementsEqual(el, b[i]));
}

export function cellElement(cell: PromptCell): VisualElement[] {
  return cell.kind === "element" ? cell.elements : [];
}

export function addRotation(deg: RotationDeg, delta: number): RotationDeg {
  const next = ((deg + delta) % 360 + 360) % 360;
  return next as RotationDeg;
}

export function cycleIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}
