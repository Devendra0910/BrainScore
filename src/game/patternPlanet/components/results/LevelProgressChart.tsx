const ORANGE = "#EA580C";
const TRACK = "#F0E6DC";
const TEXT_MUTED = "#898781";

/** Level-by-level progression: how far through the 10 levels the attempt got. */
export function LevelProgressChart({
  totalLevels,
  levelsCompleted,
  highestLevelReached,
}: {
  totalLevels: number;
  levelsCompleted: number;
  highestLevelReached: number;
}) {
  const barWidth = 22;
  const gap = 8;
  const maxHeight = 90;
  const width = totalLevels * (barWidth + gap);
  const height = maxHeight + 28;

  return (
    <div className="flex flex-col items-center gap-1 w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-sm">
        {Array.from({ length: totalLevels }, (_, i) => {
          const level = i + 1;
          const completed = level <= levelsCompleted;
          const attempted = level === highestLevelReached && !completed;
          const x = i * (barWidth + gap);
          const barHeight = completed ? maxHeight : attempted ? maxHeight * 0.4 : 6;
          const y = maxHeight - barHeight;
          const fill = completed ? ORANGE : attempted ? "#fdba74" : TRACK;
          return (
            <g key={level}>
              <rect x={x} y={y} width={barWidth} height={barHeight} rx={5} fill={fill} />
              <text
                x={x + barWidth / 2}
                y={maxHeight + 18}
                textAnchor="middle"
                fontSize="10"
                fill={TEXT_MUTED}
              >
                {level}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-4 text-[11px] text-stone-500">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: ORANGE }} />
          Completed
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#fdba74" }} />
          Reached
        </span>
      </div>
    </div>
  );
}
