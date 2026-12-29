import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";

function PlanetIllustration() {
  return (
    <svg viewBox="0 0 220 180" className="w-48 h-40 sm:w-56 sm:h-48">
      <circle cx="40" cy="30" r="2" fill="#fde68a" />
      <circle cx="180" cy="20" r="2.5" fill="#fde68a" />
      <circle cx="195" cy="60" r="1.8" fill="#fde68a" />
      <circle cx="20" cy="90" r="2" fill="#fde68a" />
      <circle cx="30" cy="140" r="1.6" fill="#fde68a" />
      <circle cx="200" cy="130" r="2" fill="#fde68a" />

      <ellipse
        cx="110"
        cy="100"
        rx="95"
        ry="24"
        fill="none"
        stroke="#fb923c"
        strokeWidth="5"
        opacity="0.55"
        transform="rotate(-8 110 100)"
      />
      <circle cx="110" cy="100" r="52" fill="#ea580c" />
      <circle cx="92" cy="82" r="14" fill="#f97316" opacity="0.55" />
      <circle cx="130" cy="110" r="9" fill="#9a3412" opacity="0.4" />
      <circle cx="100" cy="120" r="6" fill="#9a3412" opacity="0.3" />
      <ellipse
        cx="110"
        cy="100"
        rx="95"
        ry="24"
        fill="none"
        stroke="#fdba74"
        strokeWidth="5"
        opacity="0.9"
        transform="rotate(-8 110 100)"
        strokeDasharray="140 180"
      />
    </svg>
  );
}

export function StartScreen({
  onStart,
  totalDurationSec,
  totalLevels,
  startingLives,
}: {
  onStart: () => void;
  totalDurationSec: number;
  totalLevels: number;
  startingLives: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 h-full text-center px-6 py-8 bg-gradient-to-b from-stone-900 via-stone-800 to-stone-900 rounded-[2rem]">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-400">
        BrainScore by 7th Sense
      </span>

      <PlanetIllustration />

      <div className="flex items-center gap-3">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white">
          Pattern Planet
        </h1>
        <SpeakButton text="Find the hidden pattern." />
      </div>

      <p className="font-body text-lg sm:text-xl text-stone-300 max-w-md leading-relaxed">
        Find the hidden pattern.
      </p>

      <div className="flex gap-3">
        <StatChip label="seconds" value={totalDurationSec} />
        <StatChip label="levels" value={totalLevels} />
        <StatChip label="lives" value={startingLives} />
      </div>

      <PrimaryButton onClick={onStart} className="mt-2">
        Start
      </PrimaryButton>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center bg-stone-800/80 border border-orange-900/50 rounded-2xl px-4 py-2 min-w-[76px]">
      <span className="font-display text-xl font-extrabold text-orange-400 tabular-nums">{value}</span>
      <span className="text-[11px] text-stone-400 uppercase tracking-wide">{label}</span>
    </div>
  );
}
