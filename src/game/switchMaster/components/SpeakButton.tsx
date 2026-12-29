import { useCallback, useRef, useState } from "react";

export function SpeakButton({ text, onDuration }: { text: string; onDuration?: (durationMs: number) => void }) {
  const [speaking, setSpeaking] = useState(false);
  const startedAtRef = useRef(0);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  const handleClick = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onstart = () => {
      startedAtRef.current = performance.now();
      setSpeaking(true);
    };
    utterance.onend = () => {
      setSpeaking(false);
      onDuration?.(performance.now() - startedAtRef.current);
    };
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [supported, text, onDuration]);

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Play spoken instructions"
      className={`inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-orange-300 bg-white text-orange-600 shadow-sm hover:bg-orange-50 transition-colors ${speaking ? "animate-pulse" : ""}`}
    >
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor">
        <path d="M4 9v6h4l5 5V4L8 9H4z" />
        <path d="M16.5 8.5a5 5 0 010 7" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M19 6a9 9 0 010 12" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6" />
      </svg>
    </button>
  );
}
