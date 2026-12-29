import { useState } from "react";
import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import { ToyIcon } from "./ToyIcon";
import type { DeviceCapability } from "../types";

const PREVIEW_TOYS = ["toy_001", "toy_023", "toy_057", "toy_100", "toy_111"];

export function StartScreen({
  onStart,
  deviceCapability,
}: {
  onStart: () => void;
  deviceCapability: DeviceCapability;
}) {
  const [overrideWarning, setOverrideWarning] = useState(false);
  const blocked = !deviceCapability.supported && !overrideWarning;

  return (
    <div className="flex flex-col items-center justify-center gap-7 h-full text-center px-6 py-10">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-500">
        BrainScore by 7th Sense
      </span>

      <div className="flex items-center gap-3">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-stone-800">
          Toy Hunt
        </h1>
        <SpeakButton text="Find the matching toy as quickly as you can." />
      </div>

      <div className="flex gap-3 sm:gap-5">
        {PREVIEW_TOYS.map((id) => (
          <div
            key={id}
            className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-stone-100 shadow-sm flex items-center justify-center"
          >
            <ToyIcon toyId={id} className="w-[80%] h-[80%] object-contain" />
          </div>
        ))}
      </div>

      <p className="font-body text-lg sm:text-xl text-stone-700 max-w-md leading-relaxed">
        Find the matching toy as quickly as you can. We'll try a practice
        round first, then play for real.
      </p>

      {blocked ? (
        <div className="max-w-md bg-orange-50 border-2 border-orange-200 rounded-2xl px-5 py-4 text-left">
          <p className="font-display font-bold text-orange-800 mb-1">
            This screen may be too small
          </p>
          <p className="text-sm text-orange-900">{deviceCapability.reason}</p>
          <button
            type="button"
            onClick={() => setOverrideWarning(true)}
            className="mt-3 text-sm font-semibold text-orange-700 underline underline-offset-2"
          >
            Continue anyway
          </button>
        </div>
      ) : (
        <PrimaryButton onClick={onStart}>Start</PrimaryButton>
      )}
    </div>
  );
}
