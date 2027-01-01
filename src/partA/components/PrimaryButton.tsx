import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

/** Blue accent (not orange) so Part A visibly reads as the parent section,
 * distinct from Part B's child-facing games. */
const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-blue-600 text-white shadow-[0_8px_0_0_#1e3a8a] hover:bg-blue-500 active:translate-y-1 active:shadow-[0_4px_0_0_#1e3a8a]",
  ghost:
    "bg-white text-blue-700 border-2 border-blue-200 hover:bg-blue-50 active:translate-y-1",
};

export function PrimaryButton({
  variant = "primary",
  className = "",
  disabled,
  children,
  ...rest
}: PrimaryButtonProps) {
  return (
    <button
      className={`font-display text-lg sm:text-xl font-semibold rounded-2xl px-8 py-4 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 min-h-14 ${VARIANT_CLASSES[variant]} ${className}`}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
