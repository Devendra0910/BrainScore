const ORANGE = "#EA580C";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface ResponseTimeDatum {
  level: number;
  responseTimeMs: number | null;
}

/** Per-level response time, in level order. Unanswered levels (timeout mid-
 * question) show an empty track instead of a fabricated bar. */
export function ResponseTimeChart({ data }: { data: ResponseTimeDatum[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-stone-500 text-center">No questions were answered.</p>;
  }
  const maxMs = Math.max(1, ...data.map((d) => d.responseTimeMs ?? 0));
  const maxTrack = 160;

  return (
    <div className="flex flex-col gap-2 w-full">
      {data.map((d, i) => {
        const width = d.responseTimeMs !== null ? Math.max(4, (d.responseTimeMs / maxMs) * maxTrack) : 0;
        return (
          <div key={i} className="flex items-center gap-2">
            <div className="w-10 shrink-0 text-right text-xs font-display font-bold text-stone-700">
              L{d.level}
            </div>
            <svg viewBox={`0 0 ${maxTrack + 50} 16`} className="flex-1" style={{ maxWidth: maxTrack + 50 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              {d.responseTimeMs !== null ? (
                <>
                  <rect x={0} y={1} width={width} height={14} rx={7} fill={ORANGE} />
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
      <p className="text-[11px] text-center mt-1" style={{ color: TEXT_MUTED }}>
        Response time for each level that was answered
      </p>
    </div>
  );
}
