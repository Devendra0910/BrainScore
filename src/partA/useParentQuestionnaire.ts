import { useCallback, useMemo, useState } from "react";
import { QUESTIONNAIRE_ITEMS } from "./questions";
import { computeDomainScores, computeTotalScore } from "./scoring";
import { MAX_SCORE_PER_DOMAIN } from "./config";
import { DOMAINS } from "./config";
import type { AnswerValue, ParentQuestionnaireAttemptData, ParentQuestionnairePhase } from "./types";

function generateId(): string {
  return `partA-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

export interface UseParentQuestionnaireArgs {
  participantId: string;
  onComplete?: (attempt: ParentQuestionnaireAttemptData) => void;
}

/**
 * Drives Part A's linear, untimed question flow: one item on screen at a
 * time, answer taps immediately advance (or go back), and the final screen
 * is built once every item has an answer.
 */
export function useParentQuestionnaire({ participantId, onComplete }: UseParentQuestionnaireArgs) {
  const [phase, setPhase] = useState<ParentQuestionnairePhase>("start");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [finalAttempt, setFinalAttempt] = useState<ParentQuestionnaireAttemptData | null>(null);

  const totalQuestions = QUESTIONNAIRE_ITEMS.length;
  const currentItem = QUESTIONNAIRE_ITEMS[questionIndex] ?? null;

  const begin = useCallback(() => {
    setPhase("answering");
    setQuestionIndex(0);
    setAnswers({});
  }, []);

  const answer = useCallback(
    (value: AnswerValue) => {
      if (!currentItem) return;
      const nextAnswers = { ...answers, [currentItem.id]: value };
      setAnswers(nextAnswers);

      if (questionIndex + 1 >= totalQuestions) {
        const domainScores = computeDomainScores(nextAnswers);
        const attempt: ParentQuestionnaireAttemptData = {
          attemptId: generateId(),
          participantId,
          timestamp: new Date().toISOString(),
          answers: nextAnswers,
          domainScores,
          totalScore: computeTotalScore(domainScores),
          maxTotalScore: DOMAINS.length * MAX_SCORE_PER_DOMAIN,
        };
        setFinalAttempt(attempt);
        setPhase("results");
        onComplete?.(attempt);
      } else {
        setQuestionIndex((i) => i + 1);
      }
    },
    [answers, currentItem, onComplete, participantId, questionIndex, totalQuestions],
  );

  const goBack = useCallback(() => {
    setQuestionIndex((i) => Math.max(0, i - 1));
  }, []);

  const resetForNewAttempt = useCallback(() => {
    setFinalAttempt(null);
    setAnswers({});
    setQuestionIndex(0);
    setPhase("start");
  }, []);

  const progress = useMemo(
    () => ({ current: questionIndex + 1, total: totalQuestions }),
    [questionIndex, totalQuestions],
  );

  return {
    phase,
    currentItem,
    questionIndex,
    totalQuestions,
    progress,
    selectedAnswer: currentItem ? (answers[currentItem.id] ?? null) : null,
    finalAttempt,
    begin,
    answer,
    goBack,
    resetForNewAttempt,
  };
}
