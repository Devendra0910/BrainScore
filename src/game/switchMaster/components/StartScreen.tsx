import { ObjectShape } from "./ObjectShape";
import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import type { ObjectAttributes } from "../types";

const DISPLAY_OBJECTS: ObjectAttributes[] = [
  { colour: 0, shape: 0, size: 1 }, // large red circle
  { colour: 1, shape: 1, size: 1 }, // large blue square
  { colour: 0, shape: 1, size: 0 }, // small red square
  { colour: 1, shape: 0, size: 0 }, // small blue circle
];

export function StartScreen({
  onStart,
  totalDurationSec,
  totalQuestions,
  maxScore,
  colorblindMode,
}: {
  onStart: () => void;
  totalDurationSec: number;
  totalQuestions: number;
  maxScore: number;
  colorblindMode: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 h-full text-center px-6 py-8 bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 rounded-[2rem]">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-600">
        BrainScore by 7th Sense
      </span>

      <div className="flex items-center justify-center gap-3">
        {DISPLAY_OBJECTS.map((attrs, i) => (
          <div key={i} className={i % 2 === 0 ? "w-16 h-16 sm:w-20 sm:h-20" : "w-14 h-14 sm:w-16 sm:h-16"}>
            <ObjectShape attrs={attrs} colorblindMode={colorblindMode} className="w-full h-full" />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">Switch Master</h1>
        <SpeakButton text="Match the object. Watch the changing rule." />
      </div>

      <p className="font-body text-lg sm:text-xl text-stone-600 max-w-md leading-relaxed">
        Match the object. Watch the changing rule.
      </p>

      <div className="flex gap-3">
        <StatChip label="seconds" value={String(totalDurationSec)} />
        <StatChip label="questions" value={String(totalQuestions)} />
        <StatChip label="max score" value={String(maxScore)} />
      </div>

      <PrimaryButton onClick={onStart} className="mt-2">
        Start
      </PrimaryButton>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center bg-white/80 border border-orange-200 rounded-2xl px-4 py-2 min-w-[76px]">
      <span className="font-display text-xl font-extrabold text-orange-600 tabular-nums">{value}</span>
      <span className="text-[11px] text-stone-500 uppercase tracking-wide">{label}</span>
    </div>
  );
}
