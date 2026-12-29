const ORANGE = "#EA580C"; // correct switch trial
const SLATE = "#57534E"; // correct maintenance trial
const RED = "#DC2626"; // incorrect response
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface ResponseTimeDatum {
  questionNumber: number;
  responseTimeMs: number | null;
  wasCorrect: boolean | null;
  isSwitchTrial: boolean;
  isMaintenanceTrial: boolean;
}

function barColor(d: ResponseTimeDatum): string {
  if (d.wasCorrect === false) return RED;
  if (d.isSwitchTrial) return ORANGE;
  if (d.isMaintenanceTrial) return SLATE;
  return ORANGE; // the initial trial
}

/** Per-question response time, colour-coded by trial type and correctness
 * (spec section 14). Unanswered questions show an empty track instead of a
 * fabricated bar. */
export function ResponseTimeChart({ data }: { data: ResponseTimeDatum[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-stone-500 text-center">No questions were answered.</p>;
  }
  const maxMs = Math.max(1, ...data.map((d) => d.responseTimeMs ?? 0));
  const maxTrack = 150;

  return (
    <div className="flex flex-col gap-2 w-full">
      {data.map((d) => {
        const width = d.responseTimeMs !== null ? Math.max(4, (d.responseTimeMs / maxMs) * maxTrack) : 0;
        return (
          <div key={d.questionNumber} className="flex items-center gap-2">
            <div className="w-10 shrink-0 text-right text-xs font-display font-bold text-stone-700">
              Q{d.questionNumber}
            </div>
            <svg viewBox={`0 0 ${maxTrack + 50} 16`} className="flex-1" style={{ maxWidth: maxTrack + 50 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              {d.responseTimeMs !== null ? (
                <>
                  <rect x={0} y={1} width={width} height={14} rx={7} fill={barColor(d)} />
                  <text x={width + 6} y={12} fontSize="10" fontWeight="700" fill={TEXT_PRIMARY}>
                    {(d.responseTimeMs / 1000).toFixed(1)}s
                  </text>
                </>
              ) : (
                <text x={6} y={12} fontSize="10" fontWeight="700" fill={TEXT_MUTED}>
                  —
                </text>
              )}
            </svg>
          </div>
        );
      })}
      <div className="flex items-center justify-center gap-4 mt-1 text-[11px]" style={{ color: TEXT_MUTED }}>
        <LegendDot color={ORANGE} label="Correct switch" />
        <LegendDot color={SLATE} label="Correct maintenance" />
        <LegendDot color={RED} label="Incorrect" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
