import { RULE_LABEL } from "../config";
import { COLOUR_HEX } from "../objects";
import type { SortRule } from "../types";

/** Visual-only rule cue (spec section 14: "Children should not need to read
 * the rule name to understand the task") — colour shows two colour swatches,
 * shape shows a circle and a square, size shows small/large circles. */
function RuleIcon({ rule }: { rule: SortRule }) {
  switch (rule) {
    case "colour":
      return (
        <svg viewBox="0 0 48 32" className="w-10 h-7" role="img" aria-label="colour rule icon">
          <circle cx={16} cy={16} r={13} fill={COLOUR_HEX[0]} stroke="#1c1917" strokeWidth={2} />
          <circle cx={32} cy={16} r={13} fill={COLOUR_HEX[1]} stroke="#1c1917" strokeWidth={2} />
        </svg>
      );
    case "shape":
      return (
        <svg viewBox="0 0 48 32" className="w-10 h-7" role="img" aria-label="shape rule icon">
          <circle cx={14} cy={16} r={12} fill="#78716c" stroke="#1c1917" strokeWidth={2} />
          <rect x={26} y={4} width={20} height={20} rx={3} fill="#78716c" stroke="#1c1917" strokeWidth={2} />
        </svg>
      );
    case "size":
      return (
        <svg viewBox="0 0 48 32" className="w-10 h-7" role="img" aria-label="size rule icon">
          <circle cx={10} cy={20} r={6} fill="#78716c" stroke="#1c1917" strokeWidth={2} />
          <circle cx={30} cy={16} r={13} fill="#78716c" stroke="#1c1917" strokeWidth={2} />
        </svg>
      );
  }
}

export function RuleIndicator({ rule, className = "" }: { rule: SortRule; className?: string }) {
  return (
    <div
      className={`flex items-center gap-2 bg-orange-100 border-2 border-orange-300 rounded-2xl px-4 py-2 ${className}`}
    >
      <RuleIcon rule={rule} />
      <span className="font-display text-base sm:text-lg font-extrabold text-orange-700 uppercase tracking-wide">
        {RULE_LABEL[rule]}
      </span>
    </div>
  );
}
