const ORANGE = "#EA580C";
const INCORRECT = "#A8A29E"; // muted stone — never red/green, matching the rest of BrainScore's visual language
const UNANSWERED_STROKE = "#D6D3D1";
const TEXT_MUTED = "#898781";

export type LevelOutcome = "correct" | "incorrect" | "unanswered";

/** One tile per level, coloured by outcome. Never uses red/green traffic-light
 * colours (consistent with every other BrainScore results screen) and never
 * appeared during gameplay itself — only here, after the attempt ends. */
export function LevelOutcomeChart({ outcomes }: { outcomes: LevelOutcome[] }) {
  const size = 32;
  const gap = 8;
  const width = outcomes.length * (size + gap) - gap;
  const height = size + 20;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-sm">
        {outcomes.map((outcome, i) => {
          const x = i * (size + gap);
          const fill = outcome === "correct" ? ORANGE : outcome === "incorrect" ? INCORRECT : "#FFFFFF";
          const stroke = outcome === "unanswered" ? UNANSWERED_STROKE : "none";
          return (
            <g key={i}>
              <rect
                x={x}
                y={0}
                width={size}
                height={size}
                rx={8}
                fill={fill}
                stroke={stroke}
                strokeWidth={stroke !== "none" ? 2 : 0}
                strokeDasharray={outcome === "unanswered" ? "4 3" : undefined}
              />
              <text x={x + size / 2} y={size + 14} textAnchor="middle" fontSize="10" fill={TEXT_MUTED}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-4 text-[11px] text-stone-500 flex-wrap justify-center">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: ORANGE }} />
          Correct
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: INCORRECT }} />
          Incorrect
        </span>
        <span className="flex items-center gap-1">
          <span
            className="w-2.5 h-2.5 rounded-sm inline-block border border-dashed"
            style={{ borderColor: UNANSWERED_STROKE }}
          />
          Unanswered
        </span>
      </div>
    </div>
  );
}
