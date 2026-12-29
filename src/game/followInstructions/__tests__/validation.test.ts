import { describe, expect, it } from "vitest";
import { generateQuestionForLevel } from "../generators";
import { validateQuestion } from "../validation";
import type { GeneratedQuestion } from "../types";

describe("validateQuestion — structural invariants", () => {
  it("accepts a real generated question for every level", () => {
    for (let level = 1; level <= 10; level++) {
      const q = generateQuestionForLevel(level, 42 + level);
      expect(validateQuestion(q).valid).toBe(true);
    }
  });

  it("rejects a question whose expectedSequence length disagrees with requiredSelections", () => {
    const q = generateQuestionForLevel(7, 1);
    const tampered: GeneratedQuestion = { ...q, requiredSelections: 1 };
    expect(validateQuestion(tampered).valid).toBe(false);
  });

  it("rejects a question that requires selecting the same object twice", () => {
    const q = generateQuestionForLevel(7, 1);
    const tampered: GeneratedQuestion = { ...q, expectedSequence: [q.objects[0].id, q.objects[0].id] };
    expect(validateQuestion(tampered).valid).toBe(false);
  });

  it("rejects objectPositions that aren't a permutation of objects[]", () => {
    const q = generateQuestionForLevel(1, 1);
    const tampered: GeneratedQuestion = { ...q, objectPositions: q.objectPositions.slice(0, 1) };
    expect(validateQuestion(tampered).valid).toBe(false);
  });

  it("rejects two visually-indistinguishable duplicate objects", () => {
    const q = generateQuestionForLevel(2, 1);
    const tampered: GeneratedQuestion = { ...q, objects: [q.objects[0], q.objects[0], q.objects[2], q.objects[3]] };
    expect(validateQuestion(tampered).valid).toBe(false);
  });

  it("rejects an empty instruction in any language", () => {
    const q = generateQuestionForLevel(1, 1);
    const tampered: GeneratedQuestion = { ...q, instruction: { ...q.instruction, hi: "" } };
    expect(validateQuestion(tampered).valid).toBe(false);
  });
});

describe("validateQuestion — level 5 spatial validation", () => {
  it("rejects a target whose relation is shared by more than one object", () => {
    const q = generateQuestionForLevel(5, 7);
    const targetId = q.expectedSequence[0];
    const tamperedObjects = q.objects.map((o) =>
      o.id === targetId ? o : { ...o, spatial: { ...o.spatial!, relation: q.objects.find((t) => t.id === targetId)!.spatial!.relation } },
    );
    const tampered: GeneratedQuestion = { ...q, objects: tamperedObjects };
    expect(validateQuestion(tampered).valid).toBe(false);
  });

  it("rejects an object anchored to a different reference object than the scene", () => {
    const q = generateQuestionForLevel(5, 7);
    const otherRef = q.sceneReferenceId === "table" ? "box" : "table";
    const tamperedObjects = q.objects.map((o, i) =>
      i === 0 ? { ...o, spatial: { ...o.spatial!, referenceId: otherRef as never } } : o,
    );
    const tampered: GeneratedQuestion = { ...q, objects: tamperedObjects };
    expect(validateQuestion(tampered).valid).toBe(false);
  });
});

describe("validateQuestion — level 6 negation validation", () => {
  it("rejects a shape-negation question where a 'distractor' is not actually a circle", () => {
    let q = generateQuestionForLevel(6, 2);
    for (let seed = 2; q.instructionTemplateId !== "l6-negation-shape" && seed < 200; seed++) {
      q = generateQuestionForLevel(6, seed);
    }
    expect(q.instructionTemplateId).toBe("l6-negation-shape");
    const targetId = q.expectedSequence[0];
    const brokenObjects = q.objects.map((o) => (o.id === targetId ? o : { ...o, shape: "star" as const }));
    const tampered: GeneratedQuestion = { ...q, objects: brokenObjects };
    expect(validateQuestion(tampered).valid).toBe(false);
  });
});
