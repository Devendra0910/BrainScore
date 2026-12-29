import { describe, expect, it } from "vitest";
import { ALL_OBJECT_CONFIGS, complementOf, getCorrectAnswer, objectConfigId, SORT_RULES } from "../objects";
import { DEFAULT_REFERENCE_A } from "../config";
import type { ObjectAttributes, SortRule } from "../types";

describe("ALL_OBJECT_CONFIGS", () => {
  it("contains exactly the 8 configurations from spec section 6, each with a unique id 1-8", () => {
    expect(ALL_OBJECT_CONFIGS).toHaveLength(8);
    const ids = ALL_OBJECT_CONFIGS.map(objectConfigId).sort((a, b) => a - b);
    expect(ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("complementOf", () => {
  it("differs from the input on every attribute", () => {
    for (const a of ALL_OBJECT_CONFIGS) {
      const b = complementOf(a);
      expect(b.colour).not.toBe(a.colour);
      expect(b.shape).not.toBe(a.shape);
      expect(b.size).not.toBe(a.size);
    }
  });

  it("is its own inverse", () => {
    for (const a of ALL_OBJECT_CONFIGS) {
      expect(complementOf(complementOf(a))).toEqual(a);
    }
  });

  it("the default reference pair is a small red circle and a large blue square", () => {
    const b = complementOf(DEFAULT_REFERENCE_A);
    expect(DEFAULT_REFERENCE_A).toEqual({ colour: 0, shape: 0, size: 0 });
    expect(b).toEqual({ colour: 1, shape: 1, size: 1 });
  });
});

describe("getCorrectAnswer — exhaustive across every object combination and rule", () => {
  const referenceB = complementOf(DEFAULT_REFERENCE_A);
  const options: [ObjectAttributes, ObjectAttributes] = [DEFAULT_REFERENCE_A, referenceB];

  for (const target of ALL_OBJECT_CONFIGS) {
    for (const rule of SORT_RULES) {
      it(`target #${objectConfigId(target)} under rule "${rule}" resolves to exactly one option`, () => {
        const index = getCorrectAnswer(target, options, rule);
        expect([0, 1]).toContain(index);
        // The chosen option must actually share the target's value on that attribute...
        expect(options[index][rule]).toBe(target[rule]);
        // ...and the other option must not.
        expect(options[1 - index][rule]).not.toBe(target[rule]);
      });
    }
  }

  it("never uses overall visual similarity — the matching rule is the only determinant", () => {
    // Large red square vs. small red circle / large blue square (spec section 4 worked example).
    const target: ObjectAttributes = { colour: 0, shape: 1, size: 1 };
    const opts: [ObjectAttributes, ObjectAttributes] = [{ colour: 0, shape: 0, size: 0 }, { colour: 1, shape: 1, size: 1 }];
    expect(getCorrectAnswer(target, opts, "colour")).toBe(0);
    expect(getCorrectAnswer(target, opts, "shape")).toBe(1);
    expect(getCorrectAnswer(target, opts, "size")).toBe(1);
  });

  it("throws if the two options do not differ on the active rule's attribute", () => {
    const target: ObjectAttributes = { colour: 0, shape: 0, size: 0 };
    const opts: [ObjectAttributes, ObjectAttributes] = [
      { colour: 0, shape: 0, size: 0 },
      { colour: 0, shape: 1, size: 1 },
    ];
    expect(() => getCorrectAnswer(target, opts, "colour")).toThrow("Invalid question");
  });
});

describe("SORT_RULES", () => {
  it("has exactly the three spec-defined sorting rules", () => {
    expect(new Set(SORT_RULES)).toEqual(new Set<SortRule>(["colour", "shape", "size"]));
  });
});
