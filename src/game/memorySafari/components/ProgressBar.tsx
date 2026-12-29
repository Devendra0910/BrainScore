export function ProgressBar({
  progress,
  colorClassName = "bg-sun-400",
}: {
  /** 0 to 1 */
  progress: number;
  colorClassName?: string;
}) {
  const pct = Math.min(100, Math.max(0, progress * 100));
  return (
    <div
      className="w-full h-4 rounded-full bg-white/60 border border-safari-200 overflow-hidden"
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full ${colorClassName} transition-[width] duration-150 ease-linear`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
