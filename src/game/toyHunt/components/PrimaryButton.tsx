import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-orange-600 text-white shadow-[0_8px_0_0_#9a3412] hover:bg-orange-500 active:translate-y-1 active:shadow-[0_4px_0_0_#9a3412]",
  ghost:
    "bg-white text-orange-700 border-2 border-orange-200 hover:bg-orange-50 active:translate-y-1",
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
