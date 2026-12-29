import { ToyIcon } from "./ToyIcon";

export function ToyCard({
  toyId,
  onClick,
  flashKey,
  disabled,
}: {
  toyId: string;
  onClick: () => void;
  /** Present + unique per tap when this exact cell was just an incorrect pick; drives a self-fading CSS overlay, no JS timer needed. */
  flashKey: number | undefined;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={toyId}
      className="relative flex items-center justify-center rounded-xl bg-stone-100 border-2 border-transparent hover:border-orange-200 transition-colors duration-150 min-w-0 min-h-0 aspect-square disabled:opacity-60"
    >
      <ToyIcon toyId={toyId} className="w-[78%] h-[78%] object-contain" />
      {flashKey !== undefined && (
        <div
          key={flashKey}
          className="animate-toy-flash absolute inset-0 rounded-xl border-2 border-red-500 bg-red-50/80"
        >
          <span className="absolute top-1 right-1 rounded-full bg-red-600 text-white text-[10px] sm:text-xs font-bold px-1.5 py-0.5 leading-none shadow">
            -5s
          </span>
        </div>
      )}
    </button>
  );
}
