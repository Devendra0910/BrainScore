import { useCallback, useState } from "react";
import { LANGUAGE_LABEL, SPEECH_LANG_CODE } from "../config";
import { AnimalIcon } from "../../memorySafari/icons/AnimalIcon";
import { BallIcon } from "../icons/BallIcon";
import { FruitIcon } from "../icons/FruitIcon";
import { PrimaryButton } from "./PrimaryButton";
import type { Language } from "../types";

const LANGUAGES: Language[] = ["en", "hi", "mr"];

export function StartScreen({
  onStart,
  activeResponseTimeBudgetSec,
  totalLevels,
  maxScore,
  language,
  onLanguageChange,
}: {
  onStart: () => void;
  activeResponseTimeBudgetSec: number;
  totalLevels: number;
  maxScore: number;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}) {
  const [audioChecked, setAudioChecked] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const checkAudio = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      language === "hi" ? "नमस्ते" : language === "mr" ? "नमस्कार" : "Hello",
    );
    utterance.lang = SPEECH_LANG_CODE[language];
    utterance.onend = () => setAudioChecked(true);
    window.speechSynthesis.speak(utterance);
  }, [language, supported]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 h-full text-center px-6 py-8 bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 rounded-[2rem] overflow-y-auto">
      <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-600">
        BrainScore by 7th Sense
      </span>

      <div className="flex items-center justify-center gap-2">
        <div className="w-16 h-16 sm:w-20 sm:h-20">
          <AnimalIcon id="rabbit" className="w-full h-full" />
        </div>
        <div className="w-16 h-16 sm:w-20 sm:h-20">
          <FruitIcon fruitId="apple" className="w-full h-full" />
        </div>
        <div className="w-16 h-16 sm:w-20 sm:h-20">
          <BallIcon colour="blue" size="large" className="w-full h-full" />
        </div>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-stone-800">Follow My Instructions</h1>

      <p className="font-body text-lg sm:text-xl text-stone-600 max-w-md leading-relaxed">
        Listen carefully and follow the instructions.
      </p>

      <div className="flex gap-3">
        <StatChip label="seconds" value={String(activeResponseTimeBudgetSec)} />
        <StatChip label="levels" value={String(totalLevels)} />
        <StatChip label="max score" value={String(maxScore)} />
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Language</span>
        <div className="flex gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`px-4 py-2 rounded-xl text-sm font-display font-bold border-2 transition-colors ${
                language === lang
                  ? "bg-orange-600 text-white border-orange-700"
                  : "bg-white text-stone-700 border-stone-200 hover:border-orange-300"
              }`}
            >
              {LANGUAGE_LABEL[lang]}
            </button>
          ))}
        </div>
      </div>

      {supported && (
        <button
          type="button"
          onClick={checkAudio}
          className="text-xs font-semibold text-stone-500 underline underline-offset-2"
        >
          {audioChecked ? "Audio working ✓ — tap to hear again" : "Tap to check audio"}
        </button>
      )}

      <PrimaryButton onClick={onStart} className="mt-1">
        Start
      </PrimaryButton>
      <span className="text-xs text-stone-500">Starts with an unscored practice round first.</span>
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center bg-white/80 border border-orange-200 rounded-2xl px-4 py-2 min-w-[76px]">
      <span className="font-display text-xl font-extrabold text-orange-600 tabular-nums">{value}</span>
      <span className="text-[11px] text-stone-500 uppercase tracking-wide">{label}</span>
    </div>
  );
}
