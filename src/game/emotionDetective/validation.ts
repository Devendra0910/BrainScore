import { levelConfigFor } from "./config";
import type { GeneratedQuestion } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateQuestion(q: GeneratedQuestion): ValidationResult {
  const errors: string[] = [];
  const cfg = levelConfigFor(q.level);

  if (q.options.length !== cfg.answerOptionsCount) {
    errors.push(`Expected ${cfg.answerOptionsCount} options, got ${q.options.length}`);
  }

  if (q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
    errors.push(`correctOptionIndex ${q.correctOptionIndex} out of range`);
  }

  // Every option must be visually distinct — same character AND same emotion
  // AND same intensity would be an indistinguishable duplicate card.
  for (let i = 0; i < q.options.length; i++) {
    for (let j = i + 1; j < q.options.length; j++) {
      const a = q.options[i];
      const b = q.options[j];
      if (a.characterId === b.characterId && a.emotion === b.emotion && a.intensity === b.intensity) {
        errors.push(`Options ${i} and ${j} are identical (same character, emotion, and intensity)`);
      }
    }
  }

  if (!q.instructionText.trim()) errors.push("instructionText is empty");
  if (!q.explanation.trim()) errors.push("explanation is empty");

  if (q.promptKind === "reference-face") {
    if (!q.referenceFace) {
      errors.push("reference-face prompt requires a referenceFace");
    } else if (
      q.options.some(
        (o) =>
          o.characterId === q.referenceFace!.characterId &&
          o.emotion === q.referenceFace!.emotion &&
          o.intensity === q.referenceFace!.intensity,
      )
    ) {
      errors.push("An option duplicates the reference face exactly");
    }
    const sameEmotionOptions = q.options.filter((o) => o.emotion === q.referenceFace?.emotion);
    if (sameEmotionOptions.length !== 1) {
      errors.push(
        `Expected exactly one option to share the reference emotion, found ${sameEmotionOptions.length}`,
      );
    }
  }

  if (q.promptKind === "scenario") {
    if (!q.scenarioId) errors.push("scenario prompt requires a scenarioId");
    if (!q.scenarioContext) errors.push("scenario prompt requires scenarioContext");
    if (q.level === 9) {
      const ctx = q.scenarioContext;
      if (!ctx?.leftCharacterId || !ctx?.rightCharacterId || !ctx?.targetSide) {
        errors.push("level 9 scenarioContext requires leftCharacterId, rightCharacterId, and targetSide");
      } else if (ctx.leftCharacterId === ctx.rightCharacterId) {
        errors.push("level 9 scene characters must be different people");
      }
    }
    if (q.level === 10 && !q.scenarioContext?.characterId) {
      errors.push("level 10 scenarioContext requires characterId");
    }
  }

  return { valid: errors.length === 0, errors };
}

export function generateValidated(
  factory: () => GeneratedQuestion,
  maxAttempts = 25,
): GeneratedQuestion {
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const q = factory();
    const result = validateQuestion(q);
    if (result.valid) return q;
    lastErrors = result.errors;
  }
  throw new Error(
    `Failed to generate a valid question after ${maxAttempts} attempts: ${lastErrors.join("; ")}`,
  );
}
