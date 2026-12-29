import { Chest } from "./Chest";
import type { SlotPoint } from "../engine/layout";
import type { GridLayout, LevelPlan } from "../types";

export function ChestGrid({
  plan,
  layout,
  chestPositions,
  revealChestId,
  selectionEnabled,
  onSelect,
}: {
  plan: LevelPlan;
  layout: GridLayout;
  chestPositions: Record<string, SlotPoint>;
  revealChestId: string | null;
  selectionEnabled: boolean;
  onSelect: (slot: number) => void;
}) {
  const aspect = layout.cols / layout.rows;

  return (
    <div
      className="relative w-full max-w-md mx-auto"
      style={{ aspectRatio: Math.max(1, aspect), maxHeight: "60vh" }}
    >
      {plan.chestIds.map((chestId) => {
        const position = chestPositions[chestId];
        if (!position) return null;
        const slot = plan.finalArrangement.indexOf(chestId);
        return (
          <Chest
            key={chestId}
            position={position}
            showDiamond={chestId === revealChestId}
            disabled={!selectionEnabled}
            onClick={() => onSelect(slot)}
          />
        );
      })}
    </div>
  );
}
