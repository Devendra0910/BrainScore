import type { LevelAttemptData } from "../../types";

const STATUS_LABEL: Record<LevelAttemptData["completionStatus"], string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};
const STATUS_CLASS: Record<LevelAttemptData["completionStatus"], string> = {
  correct: "text-green-600",
  incorrect: "text-red-600",
  unanswered: "text-stone-400",
};

/** Spec section 13 — the required level-wise performance table. */
export function LevelTable({ levels }: { levels: LevelAttemptData[] }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-stone-500 text-xs uppercase tracking-wide">
            <th className="text-left font-semibold py-1">Level</th>
            <th className="text-right font-semibold py-1">Chests</th>
            <th className="text-right font-semibold py-1">Moves</th>
            <th className="text-center font-semibold py-1">Result</th>
            <th className="text-right font-semibold py-1">Latency</th>
          </tr>
        </thead>
        <tbody>
          {levels
            .slice()
            .sort((a, b) => a.level - b.level)
            .map((l) => (
              <tr key={l.level} className="border-t border-stone-100">
                <td className="py-1.5 font-display font-bold text-stone-800">{l.level}</td>
                <td className="py-1.5 text-right text-stone-600">{l.chestCount}</td>
                <td className="py-1.5 text-right text-stone-600">{l.swaps.length}</td>
                <td className={`py-1.5 text-center font-semibold ${STATUS_CLASS[l.completionStatus]}`}>
                  {STATUS_LABEL[l.completionStatus]}
                </td>
                <td className="py-1.5 text-right text-stone-600 tabular-nums">
                  {l.responseLatencyMs !== null ? `${(l.responseLatencyMs / 1000).toFixed(2)}s` : "—"}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
