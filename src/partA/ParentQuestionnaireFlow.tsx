import { useParentQuestionnaire } from "./useParentQuestionnaire";
import { StartScreen } from "./components/StartScreen";
import { QuestionScreen } from "./components/QuestionScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import type { ParentQuestionnaireAttemptData } from "./types";

export interface ParentQuestionnaireFlowProps {
  participantId: string;
  onComplete?: (attempt: ParentQuestionnaireAttemptData) => void;
  onNext?: () => void;
  standalone?: boolean;
}

/**
 * Part A — a self-contained parent/caregiver questionnaire. Owns its own
 * linear question flow and domain scoring; the host app only needs
 * participantId and the onComplete/onNext callbacks to integrate it,
 * mirroring every Part B game's top-level component shape.
 */
export function ParentQuestionnaireFlow({
  participantId,
  onComplete,
  onNext,
  standalone = false,
}: ParentQuestionnaireFlowProps) {
  const qa = useParentQuestionnaire({ participantId, onComplete });

  return (
    <div className="w-full h-full min-h-[640px] rounded-[2rem] overflow-hidden">
      {qa.phase === "start" && <StartScreen onStart={qa.begin} />}

      {qa.phase === "answering" && qa.currentItem && (
        <QuestionScreen
          item={qa.currentItem}
          questionNumber={qa.progress.current}
          totalQuestions={qa.progress.total}
          selectedAnswer={qa.selectedAnswer}
          onAnswer={qa.answer}
          onBack={qa.goBack}
        />
      )}

      {qa.phase === "results" && qa.finalAttempt && (
        <ResultsScreen
          attempt={qa.finalAttempt}
          onNext={onNext}
          onPlayAgain={qa.resetForNewAttempt}
          standalone={standalone}
        />
      )}
    </div>
  );
}
