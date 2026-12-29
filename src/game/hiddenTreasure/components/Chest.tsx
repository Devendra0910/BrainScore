import { useEffect, useRef, useState } from "react";
import { assetPath } from "../../../assetPath";
import type { SlotPoint } from "../engine/layout";

/**
 * One treasure chest rendered at an absolute percentage position within its
 * grid container — the same visual chest for every slot (spec section 7:
 * "all treasure chests must be visually identical"). Position changes are
 * driven entirely by the `position` prop, so the swap animation engine can
 * move this component smoothly frame-by-frame without re-mounting it.
 */
export function Chest({
  position,
  showDiamond,
  onClick,
  disabled,
}: {
  position: SlotPoint;
  showDiamond: boolean;
  onClick: () => void;
  disabled: boolean;
}) {
  // Purely cosmetic: when the reveal ends (showDiamond true -> false), briefly
  // flash the chest open as the diamond "drops in", then close it again —
  // spec section 7: "the diamond can then descend into the chest before the
  // lid closes." This never touches gameplay state, only local rendering.
  const [justClosed, setJustClosed] = useState(false);
  const wasShowing = useRef(showDiamond);
  useEffect(() => {
    const transitionedToHidden = wasShowing.current && !showDiamond;
    wasShowing.current = showDiamond;
    if (transitionedToHidden) {
      setJustClosed(true);
      const timeout = setTimeout(() => setJustClosed(false), 350);
      return () => clearTimeout(timeout);
    }
  }, [showDiamond]);

  const open = justClosed;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="treasure chest"
      className="absolute flex flex-col items-center justify-end disabled:cursor-default"
      style={{
        left: `${position.xPct}%`,
        top: `${position.yPct}%`,
        transform: "translate(-50%, -50%)",
        width: "22%",
        aspectRatio: "1 / 1.1",
      }}
    >
      {showDiamond && (
        <img
          src={assetPath("/hiddenTreasure/diamond.png")}
          alt=""
          draggable={false}
          className="absolute left-1/2 w-[55%]"
          style={{ bottom: "78%", transform: "translateX(-50%)" }}
        />
      )}
      <img
        src={assetPath("/hiddenTreasure/chest_shadow.png")}
        alt=""
        draggable={false}
        className="absolute left-1/2 bottom-0 w-[90%] opacity-70"
        style={{ transform: "translateX(-50%)" }}
      />
      <img
        src={assetPath(open ? "/hiddenTreasure/chest_open.png" : "/hiddenTreasure/chest_closed.png")}
        alt=""
        draggable={false}
        className="relative w-full"
      />
    </button>
  );
}
