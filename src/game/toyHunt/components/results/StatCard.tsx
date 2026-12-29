export function StatCard({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl px-4 py-3 min-w-[110px] ${
        accent ? "bg-orange-600 text-white" : "bg-white text-stone-800"
      } shadow-sm border ${accent ? "border-orange-700" : "border-stone-100"}`}
    >
      <span className="font-display text-xl font-extrabold tabular-nums">
        {value}
      </span>
      <span
        className={`text-xs font-semibold mt-0.5 text-center ${accent ? "text-white/90" : "text-stone-600"}`}
      >
        {label}
      </span>
    </div>
  );
}
