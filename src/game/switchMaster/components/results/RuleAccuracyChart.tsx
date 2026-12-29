import { RULE_LABEL } from "../../config";
import type { RuleAccuracyDatum } from "../../types";

const ORANGE = "#EA580C";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

/** Horizontal bars for accuracy by sorting rule (spec section 13.G). */
export function RuleAccuracyChart({ data }: { data: RuleAccuracyDatum[] }) {
  const maxTrack = 180;
  return (
    <div className="flex flex-col gap-3 w-full">
      {data.map((d) => {
        const pct = d.accuracy ?? 0;
        const width = Math.max(4, (pct / 100) * maxTrack);
        return (
          <div key={d.rule} className="flex items-center gap-2">
            <div className="w-16 shrink-0 text-right text-xs font-display font-bold text-stone-700">
              {RULE_LABEL[d.rule]}
            </div>
            <svg viewBox={`0 0 ${maxTrack + 70} 16`} className="flex-1" style={{ maxWidth: maxTrack + 70 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              <rect x={0} y={1} width={width} height={14} rx={7} fill={ORANGE} />
              <text x={width + 6} y={12} fontSize="10" fontWeight="700" fill={TEXT_PRIMARY}>
                {d.accuracy !== null ? `${d.accuracy.toFixed(0)}%` : "—"}
              </text>
            </svg>
            <span className="text-[10px] w-16 shrink-0" style={{ color: TEXT_MUTED }}>
              {d.correct}/{d.attempted}
            </span>
          </div>
        );
      })}
    </div>
  );
}
