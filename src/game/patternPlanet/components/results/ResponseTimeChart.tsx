const ORANGE = "#EA580C";
const RETRY = "#fdba74";
const TRACK = "#F0E6DC";
const TEXT_PRIMARY = "#0b0b0b";
const TEXT_MUTED = "#898781";

export interface ResponseTimeDatum {
  level: number;
  responseTimeMs: number;
  isRetry: boolean;
}

/** Per-question response time, in attempt order (including retries). */
export function ResponseTimeChart({ data }: { data: ResponseTimeDatum[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-stone-500 text-center">No questions were answered.</p>;
  }
  const maxMs = Math.max(1, ...data.map((d) => d.responseTimeMs));
  const maxTrack = 160;

  return (
    <div className="flex flex-col gap-2 w-full">
      {data.map((d, i) => {
        const width = Math.max(4, (d.responseTimeMs / maxMs) * maxTrack);
        return (
          <div key={i} className="flex items-center gap-2">
            <div className="w-14 shrink-0 text-right text-xs font-display font-bold text-stone-700">
              L{d.level}
              {d.isRetry && <span className="text-[9px] text-stone-400 block font-normal">retry</span>}
            </div>
            <svg viewBox={`0 0 ${maxTrack + 50} 16`} className="flex-1" style={{ maxWidth: maxTrack + 50 }}>
              <rect x={0} y={1} width={maxTrack} height={14} rx={7} fill={TRACK} />
              <rect x={0} y={1} width={width} height={14} rx={7} fill={d.isRetry ? RETRY : ORANGE} />
              <text x={width + 6} y={12} fontSize="10" fontWeight="700" fill={TEXT_PRIMARY}>
                {(d.responseTimeMs / 1000).toFixed(1)}s
              </text>
            </svg>
          </div>
        );
      })}
      <p className="text-[11px] text-center mt-1" style={{ color: TEXT_MUTED }}>
        Response time for each question, in order answered
      </p>
    </div>
  );
}
