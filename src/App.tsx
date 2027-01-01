import { useCallback, useMemo, useState } from "react";
import { MemorySafariGame } from "./game/memorySafari";
import type { MemorySafariAttemptData } from "./game/memorySafari";
import { ToyHuntGame } from "./game/toyHunt";
import type { ToyHuntAttemptData } from "./game/toyHunt";
import { PatternPlanetGame } from "./game/patternPlanet";
import type { PatternPlanetAttemptData } from "./game/patternPlanet";
import { TeddyLookingGame } from "./game/teddyLooking";
import type { TeddyLookingAttemptData } from "./game/teddyLooking";
import { EmotionDetectiveGame } from "./game/emotionDetective";
import type { EmotionDetectiveAttemptData } from "./game/emotionDetective";
import { SwitchMasterGame } from "./game/switchMaster";
import type { SwitchMasterAttemptData } from "./game/switchMaster";
import { FollowInstructionsGame } from "./game/followInstructions";
import type { FollowInstructionsAttemptData } from "./game/followInstructions";
import { HiddenTreasureGame } from "./game/hiddenTreasure";
import type { HiddenTreasureAttemptData } from "./game/hiddenTreasure";
import { CognitiveRadarChart } from "./brainscore/CognitiveRadarChart";
import { SectionTransition } from "./brainscore/SectionTransition";
import { ParentQuestionnaireFlow, DomainBarChart } from "./partA";
import type { ParentQuestionnaireAttemptData } from "./partA";

const DEMO_PARTICIPANT_ID = "demo-child-001";
const DEMO_AGE_MONTHS = 54; // ~4.5 years

type Question =
  | "partA"
  | "q1"
  | "q2"
  | "q3"
  | "q4"
  | "q5"
  | "q6"
  | "q7"
  | "q8"
  | "transition"
  | "done";

/** The whole assessment reads as one continuous test — this is the order
 * the 8 games play in and what they're called in the "Section X of 8"
 * header and the between-section transition screen. Each `qN` id is just
 * an internal key tied to one specific game component (wired below in the
 * render); only the ORDER of this array determines play order and section
 * numbering, so reordering the assessment never requires touching the
 * per-game render blocks, onComplete handlers, or radar-axis mapping.
 *
 * Ordered light-to-heavy: concrete, no-penalty tasks first to build
 * confidence (Teddy Looking, Toy Hunt, Emotion Detective), memory while
 * attention is still fresh, the first lives-based task (Pattern Planet)
 * only once the app's conventions are familiar, the hardest executive-
 * function task (Switch Master) at peak mid-session capacity, then a
 * calmer listening task before finishing on the most novel, fun mechanic
 * (Hidden Treasure) for a strong close right before the score reveal. */
const GAME_SEQUENCE: { id: Exclude<Question, "transition" | "done">; label: string }[] = [
  { id: "q4", label: "Where Is Teddy Looking?" },
  { id: "q2", label: "Toy Hunt" },
  { id: "q5", label: "Emotion Detective" },
  { id: "q1", label: "Memory Safari" },
  { id: "q3", label: "Pattern Planet" },
  { id: "q6", label: "Switch Master" },
  { id: "q7", label: "Follow My Instructions" },
  { id: "q8", label: "Hidden Treasure" },
];

interface TransitionMeta {
  completedLabel: string;
  nextLabel?: string;
  nextQuestion: Question;
}

function App() {
  // Demo convenience: ?q=q2 jumps straight to a given question for review.
  const initialQuestion =
    (new URLSearchParams(window.location.search).get("q") as Question) ||
    "partA";
  const [question, setQuestion] = useState<Question>(initialQuestion);
  const [runKey, setRunKey] = useState(0);
  const [partAAttempt, setPartAAttempt] =
    useState<ParentQuestionnaireAttemptData | null>(null);
  const [q1Attempt, setQ1Attempt] = useState<MemorySafariAttemptData | null>(
    null,
  );
  const [q2Attempt, setQ2Attempt] = useState<ToyHuntAttemptData | null>(null);
  const [q3Attempt, setQ3Attempt] = useState<PatternPlanetAttemptData | null>(
    null,
  );
  const [q4Attempt, setQ4Attempt] = useState<TeddyLookingAttemptData | null>(
    null,
  );
  const [q5Attempt, setQ5Attempt] = useState<EmotionDetectiveAttemptData | null>(
    null,
  );
  const [q6Attempt, setQ6Attempt] = useState<SwitchMasterAttemptData | null>(
    null,
  );
  const [q7Attempt, setQ7Attempt] = useState<FollowInstructionsAttemptData | null>(
    null,
  );
  const [q8Attempt, setQ8Attempt] = useState<HiddenTreasureAttemptData | null>(
    null,
  );
  const [transitionMeta, setTransitionMeta] = useState<TransitionMeta | null>(
    null,
  );

  /** Replaces each game's own internal results/score screen: as soon as a
   * game finishes, we hop straight to a brief, unscored "nice work" beat and
   * on to the next section — so the 8 games read as one test, not 8 exams.
   * Every real score only ever shows up once, in the combined report. */
  const goToTransition = useCallback((completedId: Question) => {
    const index = GAME_SEQUENCE.findIndex((g) => g.id === completedId);
    const next = GAME_SEQUENCE[index + 1];
    setTransitionMeta({
      completedLabel: GAME_SEQUENCE[index].label,
      nextLabel: next?.label,
      nextQuestion: next?.id ?? "done",
    });
    setQuestion("transition");
  }, []);

  const handlePartAComplete = useCallback(
    (attempt: ParentQuestionnaireAttemptData) => {
      setPartAAttempt(attempt);
      try {
        const key = "brainscore.parentQuestionnaire.attempts";
        const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
        localStorage.setItem(key, JSON.stringify([...existing, attempt]));
      } catch {
        // Storage unavailable (e.g. private mode) — non-fatal for the demo.
      }
      // eslint-disable-next-line no-console
      console.log("Parent Questionnaire attempt captured:", attempt);
      // Unlike Part B's games, Part A's own results screen IS shown (it's a
      // distinct deliverable — the "Behavioural & Developmental Profile" —
      // not an internal step to skip past), so no transition here.
    },
    [],
  );

  const handleQ1Complete = useCallback((attempt: MemorySafariAttemptData) => {
    setQ1Attempt(attempt);
    try {
      const key = "brainscore.memorySafari.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Memory Safari attempt captured:", attempt);
    goToTransition("q1");
  }, [goToTransition]);

  const handleQ2Complete = useCallback((attempt: ToyHuntAttemptData) => {
    setQ2Attempt(attempt);
    try {
      const key = "brainscore.toyHunt.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Toy Hunt attempt captured:", attempt);
    goToTransition("q2");
  }, [goToTransition]);

  const handleQ3Complete = useCallback((attempt: PatternPlanetAttemptData) => {
    setQ3Attempt(attempt);
    try {
      const key = "brainscore.patternPlanet.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Pattern Planet attempt captured:", attempt);
    goToTransition("q3");
  }, [goToTransition]);

  const handleQ4Complete = useCallback((attempt: TeddyLookingAttemptData) => {
    setQ4Attempt(attempt);
    try {
      const key = "brainscore.teddyLooking.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Where Is Teddy Looking? attempt captured:", attempt);
    goToTransition("q4");
  }, [goToTransition]);

  const handleQ5Complete = useCallback((attempt: EmotionDetectiveAttemptData) => {
    setQ5Attempt(attempt);
    try {
      const key = "brainscore.emotionDetective.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Emotion Detective attempt captured:", attempt);
    goToTransition("q5");
  }, [goToTransition]);

  const handleQ6Complete = useCallback((attempt: SwitchMasterAttemptData) => {
    setQ6Attempt(attempt);
    try {
      const key = "brainscore.switchMaster.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Switch Master attempt captured:", attempt);
    goToTransition("q6");
  }, [goToTransition]);

  const handleQ7Complete = useCallback((attempt: FollowInstructionsAttemptData) => {
    setQ7Attempt(attempt);
    try {
      const key = "brainscore.followInstructions.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Follow My Instructions attempt captured:", attempt);
    goToTransition("q7");
  }, [goToTransition]);

  const handleQ8Complete = useCallback((attempt: HiddenTreasureAttemptData) => {
    setQ8Attempt(attempt);
    try {
      const key = "brainscore.hiddenTreasure.attempts";
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...existing, attempt]));
    } catch {
      // Storage unavailable (e.g. private mode) — non-fatal for the demo.
    }
    // eslint-disable-next-line no-console
    console.log("Hidden Treasure attempt captured:", attempt);
    goToTransition("q8");
  }, [goToTransition]);

  const restart = useCallback(() => {
    setPartAAttempt(null);
    setQ1Attempt(null);
    setQ2Attempt(null);
    setQ3Attempt(null);
    setQ4Attempt(null);
    setQ5Attempt(null);
    setQ6Attempt(null);
    setQ7Attempt(null);
    setQ8Attempt(null);
    setTransitionMeta(null);
    setRunKey((k) => k + 1);
    setQuestion("partA");
  }, []);

  const radarAxes = useMemo(
    () => [
      { label: "Memory", value: q1Attempt?.finalMemoryBrainScore ?? null },
      { label: "Attention", value: q2Attempt?.finalScore ?? null },
      { label: "Reasoning", value: q3Attempt?.finalScore ?? null },
      { label: "Social Attention", value: q4Attempt?.finalScore ?? null },
      { label: "Emotions", value: q5Attempt?.finalScore ?? null },
      { label: "Flexibility", value: q6Attempt?.finalScore ?? null },
      { label: "Comprehension", value: q7Attempt?.finalScore ?? null },
      { label: "Spatial Cognition", value: q8Attempt?.finalScore ?? null },
    ],
    [
      q1Attempt,
      q2Attempt,
      q3Attempt,
      q4Attempt,
      q5Attempt,
      q6Attempt,
      q7Attempt,
      q8Attempt,
    ],
  );

  const assessedValues = radarAxes
    .map((a) => a.value)
    .filter((v): v is number => v !== null);
  const compositeBrainScore =
    assessedValues.length > 0
      ? assessedValues.reduce((sum, v) => sum + v, 0) / assessedValues.length
      : null;

  const activeIndex = GAME_SEQUENCE.findIndex((g) => g.id === question);

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center py-6 px-3">
      <div className="w-full max-w-3xl">
        {question === "partA" && (
          <div className="flex flex-col items-center gap-2 mb-4 px-1 text-center">
            <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-widest text-blue-600">
              BrainScore Assessment
            </span>
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-white bg-blue-600 rounded-full px-6 py-2 shadow-md">
              Part A
            </span>
          </div>
        )}

        {activeIndex !== -1 && (
          <div className="flex flex-col items-center gap-2 mb-4 px-1 text-center">
            <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-widest text-orange-600">
              BrainScore Assessment
            </span>
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-white bg-orange-600 rounded-full px-6 py-2 tabular-nums shadow-md">
              Q{activeIndex + 1}/{GAME_SEQUENCE.length}
            </span>
            <div className="w-full max-w-sm h-1.5 rounded-full bg-stone-200 overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-orange-400 transition-[width] duration-300"
                style={{
                  width: `${(activeIndex / GAME_SEQUENCE.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {question === "partA" && (
          <ParentQuestionnaireFlow
            key={`partA-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            onComplete={handlePartAComplete}
            onNext={() => setQuestion(GAME_SEQUENCE[0].id)}
            standalone={false}
          />
        )}

        {question === "q1" && (
          <MemorySafariGame
            key={`q1-${runKey}`}
            childId={DEMO_PARTICIPANT_ID}
            childAgeMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ1Complete}
            onNext={() => goToTransition("q1")}
            standalone={false}
          />
        )}

        {question === "q2" && (
          <ToyHuntGame
            key={`q2-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ2Complete}
            onNext={() => goToTransition("q2")}
            standalone={false}
          />
        )}

        {question === "q3" && (
          <PatternPlanetGame
            key={`q3-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ3Complete}
            onNext={() => goToTransition("q3")}
            standalone={false}
          />
        )}

        {question === "q4" && (
          <TeddyLookingGame
            key={`q4-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ4Complete}
            onNext={() => goToTransition("q4")}
            standalone={false}
          />
        )}

        {question === "q5" && (
          <EmotionDetectiveGame
            key={`q5-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ5Complete}
            onNext={() => goToTransition("q5")}
            standalone={false}
          />
        )}

        {question === "q6" && (
          <SwitchMasterGame
            key={`q6-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ6Complete}
            onNext={() => goToTransition("q6")}
            standalone={false}
          />
        )}

        {question === "q7" && (
          <FollowInstructionsGame
            key={`q7-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ7Complete}
            onNext={() => goToTransition("q7")}
            standalone={false}
          />
        )}

        {question === "q8" && (
          <HiddenTreasureGame
            key={`q8-${runKey}`}
            participantId={DEMO_PARTICIPANT_ID}
            ageMonths={DEMO_AGE_MONTHS}
            onComplete={handleQ8Complete}
            onNext={() => goToTransition("q8")}
            standalone={false}
          />
        )}

        {question === "transition" && transitionMeta && (
          <SectionTransition
            completedLabel={transitionMeta.completedLabel}
            nextLabel={transitionMeta.nextLabel}
            isFinal={transitionMeta.nextQuestion === "done"}
            onContinue={() => setQuestion(transitionMeta.nextQuestion)}
          />
        )}

        {question === "done" && (
          <div className="flex flex-col items-center gap-6 py-10 px-4 text-center">
            <h1 className="font-display text-3xl font-extrabold text-stone-800">
              Assessment complete
            </h1>
            <p className="text-stone-500 text-sm max-w-md -mt-3">
              Two independent profiles — what the parent observes, and what
              the child demonstrated — kept separate on purpose.
            </p>

            {partAAttempt && (
              <div className="w-full max-w-xl flex flex-col items-center gap-3">
                <span className="font-display text-xs font-bold uppercase tracking-widest text-blue-600">
                  Part A · Behavioural &amp; Developmental Profile
                </span>
                <div className="bg-white rounded-3xl shadow-sm border border-blue-100 px-8 py-6 w-full">
                  <DomainBarChart
                    data={partAAttempt.domainScores.map((d) => ({
                      label: d.label,
                      score: d.score,
                      maxScore: d.maxScore,
                    }))}
                  />
                </div>
              </div>
            )}

            <div className="w-full max-w-xl flex flex-col items-center gap-3">
              <span className="font-display text-xs font-bold uppercase tracking-widest text-orange-600">
                Part B · Cognitive Performance Profile
              </span>

              {compositeBrainScore !== null && (
                <div className="flex flex-col items-center">
                  <span className="font-display text-5xl font-extrabold text-stone-800 tabular-nums">
                    {compositeBrainScore.toFixed(1)}
                  </span>
                  <span className="text-stone-500 text-sm">
                    Part B average · {assessedValues.length} of{" "}
                    {radarAxes.length} domains assessed
                  </span>
                </div>
              )}

              <div className="bg-white rounded-3xl shadow-sm border border-stone-100 px-8 py-6 w-full">
                <CognitiveRadarChart axes={radarAxes} />
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-3xl px-6 py-5 max-w-md flex flex-col items-center gap-2">
              <p className="font-display font-bold text-stone-800">
                Want to help your child build on these results?
              </p>
              <p className="text-sm text-stone-600">
                Our team can share simple, personalized activities to support
                their growth in any area above.
              </p>
              <a
                href="mailto:deven1028dcb@gmail.com?subject=BrainScore%20follow-up"
                className="font-display font-semibold text-orange-700 underline underline-offset-2"
              >
                Contact us at deven1028dcb@gmail.com
              </a>
            </div>

            <p className="text-xs text-stone-500 max-w-md leading-relaxed">
              BrainScore is an experimental set of activities, not a
              clinically validated diagnostic tool. Part A and Part B are
              scored independently and shown separately on purpose — a
              combined clinical score would require professional validation
              first. Neither should be interpreted as IQ, developmental age,
              a clinical diagnosis, or a population percentile.
            </p>

            <button
              type="button"
              onClick={restart}
              className="font-display font-semibold text-stone-600 underline underline-offset-2"
            >
              Restart demo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
