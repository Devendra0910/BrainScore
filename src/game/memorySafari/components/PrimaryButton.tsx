import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-sun-500 text-white shadow-[0_8px_0_0_#b44a10] hover:bg-sun-400 active:translate-y-1 active:shadow-[0_4px_0_0_#b44a10]",
  secondary:
    "bg-safari-500 text-white shadow-[0_8px_0_0_#306425] hover:bg-safari-400 active:translate-y-1 active:shadow-[0_4px_0_0_#306425]",
  ghost:
    "bg-white text-safari-700 border-2 border-safari-200 hover:bg-safari-50 active:translate-y-1",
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
