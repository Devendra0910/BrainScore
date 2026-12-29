import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import { AnimalIcon } from "../icons/AnimalIcon";

/**
 * Bridges Q1.1 -> Q1.2 without revealing correctness or any score, per the
 * spec's "do not reveal correctness or scores until both subtests are
 * completed" rule.
 */
export function InterstitialScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-6 py-10">
      <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center animate-ms-float">
        <AnimalIcon id="monkey" className="w-[75%] h-[75%]" />
      </div>
      <div className="flex items-center gap-3">
        <h2 className="font-display text-3xl font-extrabold text-safari-800">
          Nice work, explorer!
        </h2>
        <SpeakButton text="Nice work, explorer! Get ready for round two — a bigger safari adventure with more animals to remember." />
      </div>
      <p className="font-body text-lg text-safari-700 max-w-sm">
        Get ready for round two — a bigger safari adventure with more
        animals to remember.
      </p>
      <PrimaryButton onClick={onContinue}>Start Round 2</PrimaryButton>
    </div>
  );
}
