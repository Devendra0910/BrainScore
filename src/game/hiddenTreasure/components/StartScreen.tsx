import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import { assetPath } from "../../../assetPath";

export function StartScreen({
  onStart,
  totalDurationSec,
  totalLevels,
  maxScore,
}: {
  onStart: () => void;
  totalDurationSec: number;
  totalLevels: number;
  maxScore: number;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 h-full text-center px-6 py-8 bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 rounded-[2rem] overflow-y-auto"
      style={{
        backgroundImage: "url(/hiddenTreasure/background.webp)",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-600">
        BrainScore by 7th Sense
      </span>

      <div className="flex items-center justify-center gap-1">
        <img src={assetPath("/hiddenTreasure/diamond.png")} alt="" className="w-14 h-14 sm:w-16 sm:h-16 -mb-4 -mr-2 z-10" />
        <img src={assetPath("/hiddenTreasure/chest_closed.png")} alt="" className="w-28 h-28 sm:w-32 sm:h-32" />
      </div>

      <div className="flex items-center gap-2">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">Hidden Treasure</h1>
        <SpeakButton text="Watch the diamond, follow the chests, and remember where it's hiding." />
      </div>

      <p className="font-body text-lg sm:text-xl text-stone-600 max-w-md leading-relaxed">
        Watch the diamond, follow the chests, and remember where it's hiding.
      </p>

      <div className="flex gap-3">
        <StatChip label="seconds" value={String(totalDurationSec)} />
        <StatChip label="levels" value={String(totalLevels)} />
        <StatChip label="max score" value={String(maxScore)} />
      </div>

      <PrimaryButton onClick={onStart} className="mt-2">
        Start
      </PrimaryButton>
      <span className="text-xs text-stone-500">Starts with an unscored practice round first.</span>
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
