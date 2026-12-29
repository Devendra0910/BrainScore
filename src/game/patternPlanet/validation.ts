import { elementListsEqual } from "./elementUtils";
import type { GeneratedQuestion } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Every generated question must pass this before being presented (spec
 * section 6: "Do not assume procedural generation alone guarantees
 * unambiguous questions").
 */
export function validateQuestion(q: GeneratedQuestion): ValidationResult {
  const errors: string[] = [];

  if (q.options.length !== 4) {
    errors.push(`Expected exactly 4 options, got ${q.options.length}`);
  }

  if (q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
    errors.push(`correctOptionIndex ${q.correctOptionIndex} out of range`);
  }

  // All four options must be visually distinct from one another — except in
  // odd-one-out mode, where 3 of the 4 displayed items are *intentionally*
  // identical (that's what makes the 4th one the odd one out).
  if (q.mode === "sequence") {
    for (let i = 0; i < q.options.length; i++) {
      for (let j = i + 1; j < q.options.length; j++) {
        if (elementListsEqual(q.options[i], q.options[j])) {
          errors.push(`Options ${i} and ${j} are visually identical`);
        }
      }
    }
  }

  if (q.mode === "sequence") {
    const blanks = q.cells.filter((c) => c.kind === "blank");
    if (blanks.length !== 1) {
      errors.push(`Expected exactly 1 blank cell, found ${blanks.length}`);
    }
    const filled = q.cells.filter((c) => c.kind === "element");
    if (filled.length < 3) {
      errors.push(
        `Only ${filled.length} visible examples — insufficient to establish the pattern`,
      );
    }
  }

  if (q.mode === "odd-one-out") {
    const blanks = q.cells.filter((c) => c.kind === "blank");
    if (blanks.length !== 0) {
      errors.push(`odd-one-out questions should have no blank cells`);
    }
  }

  if (q.cells.length !== q.rows * q.cols) {
    errors.push(
      `cells.length (${q.cells.length}) !== rows*cols (${q.rows * q.cols})`,
    );
  }

  if (!q.explanation || q.explanation.trim().length === 0) {
    errors.push("Missing explanation");
  }

  if (q.rules.length === 0) {
    errors.push("Missing underlying rule description");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Generates with the provided factory until a valid question is produced
 * (or throws after too many attempts — a persistent failure indicates a
 * bug in the generator, not bad luck).
 */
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
