import { PrimaryButton } from "./PrimaryButton";
import { SpeakButton } from "./SpeakButton";
import { AnimalIcon } from "../icons/AnimalIcon";
import type { AnimalId } from "../types";

const PREVIEW_ANIMALS: AnimalId[] = ["lion", "elephant", "giraffe", "owl", "fox"];

export function IntroductionScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 h-full text-center px-6 py-10">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-safari-800">
          Memory Safari
        </h1>
        <SpeakButton text="Welcome to Memory Safari! You will play two fun rounds. First look at some animals and remember them. Then find them again. Let's go on a safari adventure!" />
      </div>

      <div className="flex gap-3 sm:gap-5">
        {PREVIEW_ANIMALS.map((id, i) => (
          <div
            key={id}
            className="animate-ms-float"
            style={{ animationDelay: `${i * 0.3}s` }}
          >
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-3xl bg-white shadow-lg flex items-center justify-center">
              <AnimalIcon id={id} className="w-[80%] h-[80%]" />
            </div>
          </div>
        ))}
      </div>

      <p className="font-body text-lg sm:text-xl text-safari-700 max-w-md leading-relaxed">
        Look closely at the animals, then find them again in the big
        jungle grid. There are two rounds — let's see how many you can
        spot!
      </p>

      <PrimaryButton onClick={onStart} className="mt-2">
        Start the Safari
      </PrimaryButton>
    </div>
  );
}
