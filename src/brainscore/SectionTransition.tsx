import { useEffect } from "react";

const AUTO_ADVANCE_MS = 2200;

/**
 * Shown between sections of the BrainScore assessment instead of each game's
 * own results/score screen — keeps the 8 games feeling like one continuous
 * test rather than 8 separate exams. No scores are shown here; the only
 * score reveal in the whole flow is the combined report at the very end.
 * Auto-advances after a short pause, or immediately on tap/click anywhere.
 */
export function SectionTransition({
  completedLabel,
  nextLabel,
  isFinal,
  onContinue,
}: {
  completedLabel: string;
  /** Next game's display name, or undefined when isFinal. */
  nextLabel?: string;
  /** True after the last game — leads into the combined report, not another game. */
  isFinal: boolean;
  onContinue: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onContinue, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [onContinue]);

  return (
    <button
      type="button"
      onClick={onContinue}
      aria-label="Continue"
      className="w-full flex flex-col items-center justify-center gap-3 py-20 px-6 text-center rounded-[2rem] bg-gradient-to-b from-orange-50 to-stone-50 border border-stone-100"
    >
      <span className="text-5xl" aria-hidden="true">
        {isFinal ? "🎉" : "⭐"}
      </span>
      <span className="font-display text-2xl font-extrabold text-stone-800">
        Nice work!
      </span>
      <span className="text-stone-500 text-sm">
        {isFinal
          ? "All done — calculating your BrainScore…"
          : `You finished ${completedLabel}. Up next: ${nextLabel}`}
      </span>
    </button>
  );
}
