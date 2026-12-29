import { BearSvg } from "./BearSvg";
import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";

export function StartScreen({
  onStart,
  totalDurationSec,
  totalLevels,
}: {
  onStart: () => void;
  totalDurationSec: number;
  totalLevels: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 h-full text-center px-6 py-8 bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 rounded-[2rem]">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-600">
        BrainScore by 7th Sense
      </span>

      <div className="w-40 h-44 sm:w-48 sm:h-52">
        <BearSvg
          characterId="teddy"
          headYaw={0}
          headPitch={0}
          pupilDirectionDeg={0}
          pupilDisplacement={0}
          armPointingDeg={null}
          bowTieColor="orange"
          className="w-full h-full"
        />
      </div>

      <div className="flex items-center gap-3">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">
          Where Is Teddy Looking?
        </h1>
        <SpeakButton text="Find the toy Teddy is looking at." />
      </div>

      <p className="font-body text-lg sm:text-xl text-stone-600 max-w-md leading-relaxed">
        Find the toy Teddy is looking at.
      </p>

      <div className="flex gap-3">
        <StatChip label="seconds" value={String(totalDurationSec)} />
        <StatChip label="levels" value={String(totalLevels)} />
        <StatChip label="tries" value="∞" />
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
