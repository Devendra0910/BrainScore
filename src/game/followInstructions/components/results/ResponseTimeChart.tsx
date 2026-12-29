const ORANGE = "#EA580C";
const RED = "#DC2626";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface ResponseTimeDatum {
  level: number;
  activeResponseTimeMs: number | null;
  correctness: boolean | null;
}

/** Per-level active response time, colour-coded by correctness (spec
 * section 14/17). Incomplete/unanswered levels show an empty track instead
 * of a fabricated bar. */
export function ResponseTimeChart({ data }: { data: ResponseTimeDatum[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-stone-500 text-center">No questions were answered.</p>;
  }
  const maxMs = Math.max(1, ...data.map((d) => d.activeResponseTimeMs ?? 0));
  const maxTrack = 150;

  return (
    <div className="flex flex-col gap-2 w-full">
      {data.map((d) => {
        const width = d.activeResponseTimeMs !== null ? Math.max(4, (d.activeResponseTimeMs / maxMs) * maxTrack) : 0;
        const color = d.correctness === false ? RED : ORANGE;
        return (
          <div key={d.level} className="flex items-center gap-2">
            <div className="w-10 shrink-0 text-right text-xs font-display font-bold text-stone-700">L{d.level}</div>
            <svg viewBox={`0 0 ${maxTrack + 50} 16`} className="flex-1" style={{ maxWidth: maxTrack + 50 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              {d.activeResponseTimeMs !== null ? (
                <>
                  <rect x={0} y={1} width={width} height={14} rx={7} fill={color} />
                  <text x={width + 6} y={12} fontSize="10" fontWeight="700" fill={TEXT_PRIMARY}>
                    {(d.activeResponseTimeMs / 1000).toFixed(1)}s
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
        <LegendDot color={ORANGE} label="Correct" />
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
