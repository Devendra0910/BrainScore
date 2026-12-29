import type { AnimalId } from "../types";
import { getAnimal } from "../animals";
import { AnimalIcon } from "../icons/AnimalIcon";

export type AnimalCardHighlight = "correct" | "missed" | "neutral";

interface AnimalCardProps {
  animalId: AnimalId;
  size?: "lg" | "md" | "sm";
  selected?: boolean;
  selectable?: boolean;
  onClick?: () => void;
  highlight?: AnimalCardHighlight;
  showLabel?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AnimalCardProps["size"]>, string> = {
  lg: "w-28 h-28 sm:w-36 sm:h-36",
  md: "w-20 h-20 sm:w-24 sm:h-24",
  sm: "w-16 h-16 sm:w-20 sm:h-20",
};

export function AnimalCard({
  animalId,
  size = "md",
  selected = false,
  selectable = false,
  onClick,
  highlight,
  showLabel = false,
}: AnimalCardProps) {
  const animal = getAnimal(animalId);

  const highlightRing =
    highlight === "correct"
      ? "ring-4 ring-safari-500"
      : highlight === "missed"
        ? "ring-4 ring-sun-400 ring-dashed"
        : "";

  const Wrapper = selectable ? "button" : "div";

  return (
    <div className="flex flex-col items-center gap-2">
      <Wrapper
        type={selectable ? "button" : undefined}
        onClick={selectable ? onClick : undefined}
        aria-pressed={selectable ? selected : undefined}
        aria-label={animal.name}
        className={`relative flex items-center justify-center rounded-3xl bg-white transition-transform duration-150 ${SIZE_CLASSES[size]} ${
          selectable
            ? "cursor-pointer hover:scale-105 active:scale-95 shadow-md"
            : "shadow-lg"
        } ${
          selected
            ? "border-4 border-safari-500 bg-safari-50"
            : "border-4 border-transparent"
        } ${highlightRing}`}
      >
        <AnimalIcon id={animalId} className="w-[82%] h-[82%]" />
        {selected && (
          <span className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full bg-safari-500 border-2 border-white shadow-md">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
        {highlight === "missed" && (
          <span className="absolute -top-2 -right-2 flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-sun-400 shadow-md text-sun-500 font-display font-bold text-sm">
            ?
          </span>
        )}
      </Wrapper>
      {showLabel && (
        <span className="font-display text-sm sm:text-base text-safari-800 font-semibold">
          {animal.name}
        </span>
      )}
    </div>
  );
}
