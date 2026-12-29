import type { GameObject, GeneratedQuestion } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function sameAttributes(a: GameObject, b: GameObject): boolean {
  return (
    a.kind === b.kind &&
    a.refId === b.refId &&
    a.colour === b.colour &&
    a.size === b.size &&
    a.shape === b.shape &&
    a.spatial?.relation === b.spatial?.relation &&
    a.spatial?.referenceId === b.spatial?.referenceId
  );
}

/** Structural checks common to every level (spec section 11): stable,
 * non-duplicate ids; object/position sets agree; no step requires
 * re-selecting an object already required earlier. */
function validateCommon(q: GeneratedQuestion): string[] {
  const errors: string[] = [];

  if (q.expectedSequence.length !== q.requiredSelections) {
    errors.push(`expectedSequence has ${q.expectedSequence.length} entries, expected ${q.requiredSelections}`);
  }

  const objectIds = new Set(q.objects.map((o) => o.id));
  if (objectIds.size !== q.objects.length) errors.push("Duplicate object ids in objects[]");

  for (const id of q.expectedSequence) {
    if (!objectIds.has(id)) errors.push(`expectedSequence references unknown object id ${id}`);
  }
  if (new Set(q.expectedSequence).size !== q.expectedSequence.length) {
    errors.push("expectedSequence requires selecting the same object twice");
  }

  const positionSet = new Set(q.objectPositions);
  if (positionSet.size !== q.objectPositions.length || positionSet.size !== objectIds.size) {
    errors.push("objectPositions is not a permutation of objects[]");
  } else {
    for (const id of q.objectPositions) {
      if (!objectIds.has(id)) errors.push(`objectPositions references unknown object id ${id}`);
    }
  }

  for (let i = 0; i < q.objects.length; i++) {
    for (let j = i + 1; j < q.objects.length; j++) {
      if (sameAttributes(q.objects[i], q.objects[j])) {
        errors.push(`Objects ${q.objects[i].id} and ${q.objects[j].id} are visually indistinguishable duplicates`);
      }
    }
  }

  for (const lang of ["en", "hi", "mr"] as const) {
    if (!q.instruction[lang]?.trim()) errors.push(`instruction.${lang} is empty`);
  }

  return errors;
}

function byId(q: GeneratedQuestion, id: string): GameObject {
  const o = q.objects.find((obj) => obj.id === id);
  if (!o) throw new Error(`unknown id ${id}`);
  return o;
}

/** Level-specific "exactly one valid object per instruction step" checks
 * (spec section 11) — re-derived from the question's own object metadata
 * rather than trusted blindly from the generator. */
function validateLevelSpecific(q: GeneratedQuestion): string[] {
  const errors: string[] = [];
  const target = byId(q, q.expectedSequence[0]);

  switch (q.level) {
    case 1: {
      if (q.objects.length !== 3) errors.push(`level 1 expects 3 objects, got ${q.objects.length}`);
      break;
    }
    case 2: {
      if (q.objects.length !== 4 || q.objects.some((o) => o.kind !== "ball")) {
        errors.push("level 2 expects 4 ball objects");
      }
      const colours = new Set(q.objects.map((o) => o.colour));
      if (colours.size !== 4) errors.push("level 2 balls must have 4 distinct colours");
      const matching = q.objects.filter((o) => o.colour === target.colour);
      if (matching.length !== 1) errors.push("level 2 target colour must match exactly one ball");
      break;
    }
    case 3: {
      if (q.objects.length !== 3 || q.objects.some((o) => o.kind !== "car")) {
        errors.push("level 3 expects 3 car objects");
      }
      const colours = new Set(q.objects.map((o) => o.colour));
      if (colours.size !== 1) errors.push("level 3 cars must share one colour");
      const sizes = new Set(q.objects.map((o) => o.size));
      if (sizes.size !== 3) errors.push("level 3 cars must have 3 distinct sizes");
      break;
    }
    case 4: {
      if (q.objects.length !== 4 || q.objects.some((o) => o.kind !== "shape" || o.shape !== "square")) {
        errors.push("level 4 expects 4 square objects");
      }
      const colours = new Set(q.objects.map((o) => o.colour));
      const sizes = new Set(q.objects.map((o) => o.size));
      if (colours.size !== 2 || sizes.size !== 2) {
        errors.push("level 4 expects a 2-colour x 2-size grid");
      }
      const matching = q.objects.filter((o) => o.colour === target.colour && o.size === target.size);
      if (matching.length !== 1) errors.push("level 4 target colour+size combination must be unique");
      break;
    }
    case 5: {
      if (!q.sceneReferenceId) errors.push("level 5 requires a sceneReferenceId");
      if (q.objects.some((o) => o.spatial?.referenceId !== q.sceneReferenceId)) {
        errors.push("level 5 every object must share the scene's reference object");
      }
      const targetRelation = target.spatial?.relation;
      const matching = q.objects.filter((o) => o.spatial?.relation === targetRelation);
      if (matching.length !== 1) errors.push("level 5 target spatial relation must match exactly one object");
      break;
    }
    case 6: {
      if (q.objects.length !== 4) errors.push(`level 6 expects 4 objects, got ${q.objects.length}`);
      if (q.instructionTemplateId === "l6-negation-shape") {
        const nonCircle = q.objects.filter((o) => o.shape !== "circle");
        if (nonCircle.length !== 1 || nonCircle[0].id !== target.id) {
          errors.push("level 6 shape-negation must have exactly one non-circle object, and it must be the target");
        }
      } else if (q.instructionTemplateId === "l6-negation-colour") {
        const majorityColour = q.objects.find((o) => o.id !== target.id)!.colour;
        const matchingMajority = q.objects.filter((o) => o.colour === majorityColour);
        if (matchingMajority.length !== 3 || matchingMajority.some((o) => o.id === target.id)) {
          errors.push("level 6 colour-negation must have exactly 3 objects sharing a colour, excluding the target");
        }
      }
      break;
    }
    case 7:
    case 9: {
      if (q.objects.length !== 6) errors.push(`level ${q.level} expects 6 objects, got ${q.objects.length}`);
      break;
    }
    case 8: {
      if (q.objects.length !== 6) errors.push("level 8 expects 6 objects");
      const balls = q.objects.filter((o) => o.kind === "ball");
      const cars = q.objects.filter((o) => o.kind === "car");
      if (balls.length !== 4 || cars.length !== 2) errors.push("level 8 expects 4 balls and 2 cars");
      const targetBall = byId(q, q.expectedSequence[0]);
      const targetCar = byId(q, q.expectedSequence[1]);
      const ballMatches = balls.filter((o) => o.colour === targetBall.colour && o.size === targetBall.size);
      const carMatches = cars.filter((o) => o.colour === targetCar.colour);
      if (ballMatches.length !== 1) errors.push("level 8 target ball colour+size must be unique among balls");
      if (carMatches.length !== 1) errors.push("level 8 target car colour must be unique among cars");
      break;
    }
    case 10: {
      if (q.objects.length !== 8) errors.push(`level 10 expects 8 objects, got ${q.objects.length}`);
      const balls = q.objects.filter((o) => o.kind === "ball");
      const cars = q.objects.filter((o) => o.kind === "car");
      if (balls.length !== 2 || cars.length !== 2) errors.push("level 10 expects 2 balls and 2 cars");
      const targetBall = byId(q, q.expectedSequence[1]);
      const targetCar = byId(q, q.expectedSequence[2]);
      const ballMatches = balls.filter((o) => o.size === targetBall.size);
      const carMatches = cars.filter((o) => o.colour === targetCar.colour);
      if (ballMatches.length !== 1) errors.push("level 10 target ball size must be unique among balls");
      if (carMatches.length !== 1) errors.push("level 10 target car colour must be unique among cars");
      break;
    }
  }

  return errors;
}

export function validateQuestion(q: GeneratedQuestion): ValidationResult {
  const errors = [...validateCommon(q), ...validateLevelSpecific(q)];
  return { valid: errors.length === 0, errors };
}

export function generateValidated(factory: () => GeneratedQuestion, maxAttempts = 25): GeneratedQuestion {
  let lastErrors: string[] = [];
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const q = factory();
    const result = validateQuestion(q);
    if (result.valid) return q;
    lastErrors = result.errors;
  }
  throw new Error(`Failed to generate a valid question after ${maxAttempts} attempts: ${lastErrors.join("; ")}`);
}
