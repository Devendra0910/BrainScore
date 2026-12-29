import { levelConfigFor } from "./config";
import { nearestByAngleFromPoint } from "./placement";
import type { GeneratedQuestion } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Every generated question must resolve to exactly one unambiguous target,
 * for every bear whose gaze matters to the answer — procedural generation
 * alone does not guarantee this, so it must be checked explicitly.
 */
export function validateQuestion(q: GeneratedQuestion): ValidationResult {
  const errors: string[] = [];
  const cfg = levelConfigFor(q.level);

  if (q.toys.length !== cfg.numberOfToys) {
    errors.push(`Expected ${cfg.numberOfToys} toys, got ${q.toys.length}`);
  }

  const toyIds = new Set(q.toys.map((t) => t.toyId));
  if (toyIds.size !== q.toys.length) {
    errors.push("Duplicate toy appears more than once in the same question");
  }

  if (!toyIds.has(q.targetToyId)) {
    errors.push(`targetToyId ${q.targetToyId} is not among the displayed toys`);
  }

  if (q.bears.length !== cfg.numberOfCharacters) {
    errors.push(`Expected ${cfg.numberOfCharacters} bear(s), got ${q.bears.length}`);
  }

  if (!q.instructionText.trim()) errors.push("instructionText is empty");
  if (!q.explanation.trim()) errors.push("explanation is empty");

  if (q.level === 9) {
    if (!q.specifiedCharacterId) {
      errors.push("Level 9 must specify which bear's gaze to follow");
    } else {
      const specifiedBear = q.bears.find((b) => b.characterId === q.specifiedCharacterId);
      const otherBear = q.bears.find((b) => b.characterId !== q.specifiedCharacterId);
      if (!specifiedBear || !otherBear) {
        errors.push("Level 9 requires exactly two distinct bears, one of them specified");
      } else {
        const resolved = nearestByAngleFromPoint(specifiedBear, q.toys, specifiedBear.pupilDirectionDeg);
        if (resolved.item.toyId !== q.targetToyId) {
          errors.push(
            `Specified bear's gaze resolves to ${resolved.item.toyId}, not the recorded target ${q.targetToyId}`,
          );
        }
        const otherResolved = nearestByAngleFromPoint(otherBear, q.toys, otherBear.pupilDirectionDeg);
        if (otherResolved.item.toyId === q.targetToyId) {
          errors.push("The non-specified bear must look at a different toy than the target");
        }
      }
    }
  } else if (q.level === 10) {
    if (q.bears.length !== 2) {
      errors.push("Level 10 requires exactly two bears");
    } else {
      for (const bear of q.bears) {
        const resolved = nearestByAngleFromPoint(bear, q.toys, bear.pupilDirectionDeg);
        if (resolved.item.toyId !== q.targetToyId) {
          errors.push(
            `Bear ${bear.characterId}'s gaze resolves to ${resolved.item.toyId}, not the shared target ${q.targetToyId}`,
          );
        }
      }
    }
  } else {
    // Single-character levels: the lone bear's gaze must resolve unambiguously.
    const bear = q.bears[0];
    if (bear) {
      const resolved = nearestByAngleFromPoint(bear, q.toys, bear.pupilDirectionDeg);
      if (resolved.item.toyId !== q.targetToyId) {
        errors.push(
          `Bear's gaze resolves to ${resolved.item.toyId}, not the recorded target ${q.targetToyId}`,
        );
      }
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
