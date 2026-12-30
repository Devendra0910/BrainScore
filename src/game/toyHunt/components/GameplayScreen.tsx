import { useEffect, useRef } from "react";
import { ToyCard } from "./ToyCard";
import { ToyIcon } from "./ToyIcon";
import { SpeakButton } from "./SpeakButton";
import { PrimaryButton } from "./PrimaryButton";
import type { FlashState } from "../useToyHuntGame";
import type { LevelDefinition } from "../types";

export function GameplayScreen({
  mode,
  levelDef,
  totalLevels,
  gridObjectIds,
  targetObjectId,
  remainingSeconds,
  maxDurationSec,
  liveScore,
  flash,
  onSelect,
  onSkipPractice,
  onGridMeasured,
}: {
  mode: "practice" | "playing";
  levelDef: LevelDefinition;
  totalLevels: number;
  gridObjectIds: string[];
  targetObjectId: string;
  remainingSeconds: number;
  maxDurationSec: number;
  liveScore: number;
  flash: FlashState | null;
  onSelect: (id: string) => void;
  onSkipPractice?: () => void;
  onGridMeasured?: (width: number, height: number) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current || !onGridMeasured) return;
    const rect = gridRef.current.getBoundingClientRect();
    onGridMeasured(rect.width / levelDef.cols, rect.height / levelDef.rows);
  }, [levelDef.cols, levelDef.rows, onGridMeasured]);

  const urgent = mode === "playing" && remainingSeconds <= 10;

  return (
    <div className="flex flex-col h-full px-3 sm:px-5 py-3 gap-3">
      {mode === "practice" ? (
        <div className="flex items-center justify-center gap-3">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-orange-600 bg-orange-50 rounded-full px-4 py-1">
            Practice round — doesn't count
          </span>
          {onSkipPractice && (
            <button
              type="button"
              onClick={onSkipPractice}
              className="text-xs font-semibold text-stone-500 underline underline-offset-2"
            >
              Skip
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-display font-bold text-stone-700">
            <span>
              Level {levelDef.level}/{totalLevels}
            </span>
            <span>
              Grid {levelDef.rows}×{levelDef.cols}
            </span>
            <span
              className={`tabular-nums ${urgent ? "text-red-600" : "text-stone-700"}`}
            >
              {Math.ceil(remainingSeconds)}s
            </span>
            <span>Score {liveScore}</span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: totalLevels }, (_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full ${
                  i < levelDef.level - 1
                    ? "bg-orange-600"
                    : i === levelDef.level - 1
                      ? "bg-orange-300"
                      : "bg-stone-200"
                }`}
              />
            ))}
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ease-linear ${urgent ? "bg-red-500" : "bg-orange-400"}`}
              style={{
                width: `${Math.max(0, Math.min(100, (remainingSeconds / maxDurationSec) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-base sm:text-lg font-bold text-stone-700">
            Find this toy.
          </span>
          <SpeakButton text="Find this toy." />
        </div>
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-stone-100 shadow-sm flex items-center justify-center">
          <ToyIcon toyId={targetObjectId} className="w-[82%] h-[82%] object-contain" />
        </div>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div className="w-full h-full max-w-[min(100%,calc(100vh-280px))] max-h-[min(100%,calc(100vh-280px))] flex items-center justify-center">
          <div
            ref={gridRef}
            className="grid gap-1.5 sm:gap-2 max-w-full max-h-full"
            style={{
              gridTemplateColumns: `repeat(${levelDef.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${levelDef.rows}, minmax(0, 1fr))`,
              aspectRatio: `${levelDef.cols} / ${levelDef.rows}`,
            }}
          >
            {gridObjectIds.map((id) => (
              <ToyCard
                key={id}
                toyId={id}
                onClick={() => onSelect(id)}
                flashKey={flash?.objectId === id ? flash.key : undefined}
                disabled={false}
              />
            ))}
          </div>
        </div>
      </div>

      {mode === "practice" && onSkipPractice && (
        <div className="flex justify-center pb-1">
          <PrimaryButton variant="ghost" onClick={onSkipPractice}>
            Skip practice, start the real hunt
          </PrimaryButton>
        </div>
      )}
    </div>
  );
}
