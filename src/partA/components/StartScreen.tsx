import { PrimaryButton } from "./PrimaryButton";
import { DOMAINS, ITEMS_PER_DOMAIN } from "../config";
import { QUESTIONNAIRE_ITEMS } from "../questions";

export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 h-full text-center px-6 py-10 bg-gradient-to-b from-blue-50 to-white rounded-[2rem]">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-blue-600">
        Part A · For parents and caregivers
      </span>

      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-800">
        Parent Questionnaire
      </h1>

      <p className="font-body text-base sm:text-lg text-stone-600 max-w-md leading-relaxed">
        A few quick questions about your child's everyday behaviour — answer
        based on what you typically observe, not just today.
      </p>

      <div className="flex gap-3 flex-wrap justify-center max-w-sm">
        <StatChip label="questions" value={String(QUESTIONNAIRE_ITEMS.length)} />
        <StatChip label="minutes" value="5–7" />
        <StatChip label="domains" value={String(DOMAINS.length)} />
      </div>

      <div className="bg-white border border-blue-100 rounded-2xl px-5 py-4 max-w-sm text-left">
        <p className="text-xs font-bold uppercase tracking-wide text-stone-400 mb-2">
          Covers
        </p>
        <ul className="text-sm text-stone-600 space-y-1">
          {DOMAINS.map((d) => (
            <li key={d.id} className="flex justify-between gap-3">
              <span>{d.label}</span>
              <span className="text-stone-400">{ITEMS_PER_DOMAIN} items</span>
            </li>
          ))}
        </ul>
      </div>

      <PrimaryButton onClick={onStart} className="mt-2">
        Start Questionnaire
      </PrimaryButton>

      <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
        This is a sample, experimental questionnaire — not a validated
        clinical instrument. It captures a parent-reported snapshot, separate
        from your child's own game-based results.
      </p>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center bg-white border border-blue-100 rounded-2xl px-4 py-2 min-w-[76px]">
      <span className="font-display text-xl font-extrabold text-blue-600 tabular-nums">{value}</span>
      <span className="text-[11px] text-stone-500 uppercase tracking-wide">{label}</span>
    </div>
  );
}
