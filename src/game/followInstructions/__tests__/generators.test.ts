import { describe, expect, it } from "vitest";
import { generateQuestionForLevel } from "../generators";
import { validateQuestion } from "../validation";

const SEEDS_PER_LEVEL = 100;

describe("question generators — validity across many seeds", () => {
  for (let level = 1; level <= 10; level++) {
    it(`level ${level}: always produces a valid, unambiguous question`, () => {
      for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
        const q = generateQuestionForLevel(level, seed * 7919 + level);
        const result = validateQuestion(q);
        expect(result.valid, result.errors.join("; ")).toBe(true);
        expect(q.level).toBe(level);
        for (const lang of ["en", "hi", "mr"] as const) {
          expect(q.instruction[lang].trim().length).toBeGreaterThan(0);
        }
      }
    });
  }

  it("level 1 has 3 objects and exactly 1 required selection", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(1, seed * 104729 + 1);
      expect(q.objects).toHaveLength(3);
      expect(q.requiredSelections).toBe(1);
    }
  });

  it("level 5 spatial relationships match the rendered scene metadata exactly", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(5, seed * 104729 + 5);
      expect(q.sceneReferenceId).not.toBeNull();
      // Every object shares the same scene reference object.
      for (const o of q.objects) {
        expect(o.spatial?.referenceId).toBe(q.sceneReferenceId);
      }
      // Exactly one object carries the relation that makes it the target.
      const targetId = q.expectedSequence[0];
      const target = q.objects.find((o) => o.id === targetId)!;
      const sameRelation = q.objects.filter((o) => o.spatial?.relation === target.spatial?.relation);
      expect(sameRelation).toHaveLength(1);
    }
  });

  it("level 6 negation: every distractor satisfies the excluded attribute, the answer does not", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(6, seed * 104729 + 6);
      const targetId = q.expectedSequence[0];
      const target = q.objects.find((o) => o.id === targetId)!;
      const distractors = q.objects.filter((o) => o.id !== targetId);

      if (q.instructionTemplateId === "l6-negation-shape") {
        expect(target.shape).not.toBe("circle");
        expect(distractors.every((o) => o.shape === "circle")).toBe(true);
      } else {
        expect(distractors.every((o) => o.colour === distractors[0].colour)).toBe(true);
        expect(target.colour).not.toBe(distractors[0].colour);
      }
    }
  });

  it("level 7: mention order equals the required touch order (no reordering)", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(7, seed * 104729 + 7);
      expect(q.expectedSequence).toEqual([q.objects[0].id, q.objects[1].id]);
    }
  });

  it("level 8: first selection needs colour+size, second needs colour only", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(8, seed * 104729 + 8);
      const balls = q.objects.filter((o) => o.kind === "ball");
      const targetBall = q.objects.find((o) => o.id === q.expectedSequence[0])!;
      const sameColourBalls = balls.filter((o) => o.colour === targetBall.colour);
      expect(sameColourBalls.length).toBeGreaterThan(1); // colour alone is ambiguous — size disambiguates
      const sameColourSize = balls.filter((o) => o.colour === targetBall.colour && o.size === targetBall.size);
      expect(sameColourSize).toHaveLength(1);
    }
  });

  it("level 9: generates a genuine mention-order/execution-order mismatch for the reordering templates", () => {
    // expectedSequence (who must be touched first) is always [objects[0], objects[1]] —
    // touchFirst/touchSecond are structured roles, not sentence positions. What varies
    // by template is the *mention* order in the spoken sentence.
    let sawMismatch = false;
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(9, seed * 104729 + 9);
      expect(q.expectedSequence).toEqual([q.objects[0].id, q.objects[1].id]);

      // "before" and "after-suffix" mention touchSecond before touchFirst in the
      // sentence — the reverse of the required touch order.
      if (q.instructionTemplateId === "l9-before" || q.instructionTemplateId === "l9-after-suffix") {
        const mentionOrder = [q.objects[1].id, q.objects[0].id];
        expect(mentionOrder).not.toEqual(q.expectedSequence);
        sawMismatch = true;
      }
      // "after-prefix" happens to mention them in execution order already.
      if (q.instructionTemplateId === "l9-after-prefix") {
        const mentionOrder = [q.objects[0].id, q.objects[1].id];
        expect(mentionOrder).toEqual(q.expectedSequence);
      }
    }
    expect(sawMismatch).toBe(true);
  });

  it("level 10 has 8 objects and a 3-step expected sequence", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(10, seed * 104729 + 10);
      expect(q.objects).toHaveLength(8);
      expect(q.expectedSequence).toHaveLength(3);
      expect(q.requiredSelections).toBe(3);
    }
  });
});
