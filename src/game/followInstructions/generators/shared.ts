import { ANIMAL_IDS, FRUIT_REFS, TOY_REFS } from "../objectLibrary";
import { shuffle, type RandomFn } from "../random";
import type { GameObject, ObjectKind } from "../types";

export function questionId(level: number, seed: number): string {
  return `fi-l${level}-${seed}`;
}

let autoCounter = 0;

/** Builds a GameObject with a stable, collision-free id. Object ids are what
 * responses are evaluated against (spec section 10) — never screen position. */
export function makeObject(partial: Omit<GameObject, "id">): GameObject {
  autoCounter += 1;
  const parts = [partial.kind, partial.refId, partial.colour, partial.size, partial.shape].filter(Boolean);
  return { ...partial, id: `${parts.join("-")}-${autoCounter}` };
}

export interface GenericCandidate {
  kind: Extract<ObjectKind, "animal" | "toy" | "fruit">;
  refId: string;
}

/** The cross-category "familiar everyday object" pool used by levels that
 * need visually and semantically distinct items (spec section 5, level 1:
 * "use familiar everyday objects with visually distinct appearances"). */
export function genericPool(): GenericCandidate[] {
  return [
    ...ANIMAL_IDS.map((refId) => ({ kind: "animal" as const, refId })),
    ...TOY_REFS.map((t) => ({ kind: "toy" as const, refId: t.id })),
    ...FRUIT_REFS.map((f) => ({ kind: "fruit" as const, refId: f.id })),
  ];
}

/** Samples `count` candidates that are each from a *different* category when
 * possible, so distractors are never confusable near-duplicates of the
 * target by category alone. */
export function sampleDistinctCategoryObjects(count: number, rng: RandomFn): GenericCandidate[] {
  const byCategory = new Map<string, GenericCandidate[]>();
  for (const c of genericPool()) {
    const list = byCategory.get(c.kind) ?? [];
    list.push(c);
    byCategory.set(c.kind, list);
  }
  const categories = shuffle(Array.from(byCategory.keys()), rng);
  const result: GenericCandidate[] = [];
  let categoryIndex = 0;
  const pools = new Map(Array.from(byCategory.entries()).map(([k, v]) => [k, shuffle(v, rng)]));
  while (result.length < count) {
    const category = categories[categoryIndex % categories.length];
    const pool = pools.get(category)!;
    if (pool.length > 0) {
      result.push(pool.shift()!);
    }
    categoryIndex += 1;
    if (categoryIndex > count * categories.length + categories.length) break; // pools exhausted
  }
  return result;
}

export function objectPositions(objects: GameObject[], rng: RandomFn): string[] {
  return shuffle(
    objects.map((o) => o.id),
    rng,
  );
}
