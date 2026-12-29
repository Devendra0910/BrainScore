import { DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS, DEFAULT_REFERENCE_A, DEFAULT_RULE_SEQUENCE, RULE_INSTRUCTION_TEXT } from "../config";
import { complementOf, getCorrectAnswer, SORT_RULES } from "../objects";
import type { RandomFn } from "../random";
import { createSeededRandom } from "../random";
import type { BitValue, GeneratedQuestion, ObjectAttributes, RuleSequenceEntry, SortRule } from "../types";

function pickBit(rng: RandomFn): BitValue {
  return rng() < 0.5 ? 0 : 1;
}

function thirdRule(a: SortRule, b: SortRule): SortRule {
  return SORT_RULES.find((r) => r !== a && r !== b)!;
}

/**
 * Builds one target configuration for a switch trial, steering whether it is
 * a conflict or non-conflict trial (spec section 10) by directly controlling
 * the target's bits on the previous and current rule's attributes — the
 * third, irrelevant attribute is free. Everything else is left to `rng`.
 */
function buildSwitchTarget(
  previousRule: SortRule,
  currentRule: SortRule,
  wantsConflict: boolean,
  rng: RandomFn,
): ObjectAttributes {
  const currentBit = pickBit(rng);
  const previousBit: BitValue = wantsConflict ? ((1 - currentBit) as BitValue) : currentBit;
  const free = thirdRule(previousRule, currentRule);

  const target = { colour: 0, shape: 0, size: 0 } as ObjectAttributes;
  target[currentRule] = currentBit;
  target[previousRule] = previousBit;
  target[free] = pickBit(rng);
  return target;
}

function buildFreeTarget(rng: RandomFn): ObjectAttributes {
  return { colour: pickBit(rng), shape: pickBit(rng), size: pickBit(rng) };
}

export interface SequenceGenerationOptions {
  ruleSequence?: RuleSequenceEntry[];
  conflictSwitchQuestionNumbers?: number[];
  referenceA?: ObjectAttributes;
}

export function generateQuestionSequence(seed: number, options: SequenceGenerationOptions = {}): GeneratedQuestion[] {
  const ruleSequence = options.ruleSequence ?? DEFAULT_RULE_SEQUENCE;
  const conflictSwitchQuestionNumbers = options.conflictSwitchQuestionNumbers ?? DEFAULT_CONFLICT_SWITCH_QUESTION_NUMBERS;
  const referenceA = options.referenceA ?? DEFAULT_REFERENCE_A;
  const referenceB = complementOf(referenceA);
  const canonicalOptions: [ObjectAttributes, ObjectAttributes] = [referenceA, referenceB];

  const rng = createSeededRandom(seed);
  const questions: GeneratedQuestion[] = [];

  for (let i = 0; i < ruleSequence.length; i++) {
    const { questionNumber, rule: activeRule } = ruleSequence[i];
    const previousRule = i === 0 ? null : ruleSequence[i - 1].rule;
    const trialType = previousRule === null ? "initial" : previousRule === activeRule ? "maintenance" : "switch";

    const target =
      trialType === "switch"
        ? buildSwitchTarget(
            previousRule!,
            activeRule,
            conflictSwitchQuestionNumbers.includes(questionNumber),
            rng,
          )
        : buildFreeTarget(rng);

    const correctCanonicalIndex = getCorrectAnswer(target, canonicalOptions, activeRule);
    const previousCanonicalIndex = previousRule ? getCorrectAnswer(target, canonicalOptions, previousRule) : null;

    const reversed = rng() < 0.5;
    const answerOptionOrder: [0 | 1, 0 | 1] = reversed ? [1, 0] : [0, 1];
    const options: [ObjectAttributes, ObjectAttributes] = [
      canonicalOptions[answerOptionOrder[0]],
      canonicalOptions[answerOptionOrder[1]],
    ];
    const correctOptionIndex = (answerOptionOrder.indexOf(correctCanonicalIndex) as 0 | 1);
    const previousRuleOptionIndex =
      previousCanonicalIndex === null ? null : (answerOptionOrder.indexOf(previousCanonicalIndex) as 0 | 1);

    const isConflictTrial =
      trialType === "switch" && previousRuleOptionIndex !== null && previousRuleOptionIndex !== correctOptionIndex;

    questions.push({
      id: `sm-q${questionNumber}`,
      questionNumber,
      activeRule,
      previousRule,
      trialType,
      target,
      references: canonicalOptions,
      answerOptionOrder,
      options,
      correctOptionIndex,
      previousRuleOptionIndex,
      isConflictTrial,
      instructionText: RULE_INSTRUCTION_TEXT[activeRule],
    });
  }

  return questions;
}

/** Spec section 4's own worked example — "large red square" against the
 * default reference pair — reused for practice so the same target visibly
 * produces a different correct answer as the rule changes across the three
 * practice steps (colour -> A, shape -> B, size -> B). */
const PRACTICE_TARGET: ObjectAttributes = { colour: 0, shape: 1, size: 1 };

export function buildPracticeQuestion(
  rule: SortRule,
  referenceA: ObjectAttributes = DEFAULT_REFERENCE_A,
  reversed = false,
): GeneratedQuestion {
  const referenceB = complementOf(referenceA);
  const canonicalOptions: [ObjectAttributes, ObjectAttributes] = [referenceA, referenceB];
  const correctCanonicalIndex = getCorrectAnswer(PRACTICE_TARGET, canonicalOptions, rule);
  const answerOptionOrder: [0 | 1, 0 | 1] = reversed ? [1, 0] : [0, 1];
  const options: [ObjectAttributes, ObjectAttributes] = [
    canonicalOptions[answerOptionOrder[0]],
    canonicalOptions[answerOptionOrder[1]],
  ];

  return {
    id: `sm-practice-${rule}`,
    questionNumber: 0,
    activeRule: rule,
    previousRule: null,
    trialType: "initial",
    target: PRACTICE_TARGET,
    references: canonicalOptions,
    answerOptionOrder,
    options,
    correctOptionIndex: answerOptionOrder.indexOf(correctCanonicalIndex) as 0 | 1,
    previousRuleOptionIndex: null,
    isConflictTrial: false,
    instructionText: RULE_INSTRUCTION_TEXT[rule],
  };
}
