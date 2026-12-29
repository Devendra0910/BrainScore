import { describe, expect, it } from "vitest";
import { levelConfigFor, subdomainForLevel } from "../config";
import { generateQuestionForLevel } from "../generators";
import { validateQuestion } from "../validation";

const SEEDS_PER_LEVEL = 80;

describe("question generators — validity across many seeds", () => {
  for (let level = 1; level <= 10; level++) {
    it(`level ${level}: always produces a valid, unambiguous question`, () => {
      for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
        const q = generateQuestionForLevel(level, seed * 7919 + level);
        const result = validateQuestion(q);
        expect(result.valid, result.errors.join("; ")).toBe(true);
        expect(q.level).toBe(level);

        const cfg = levelConfigFor(level);
        expect(q.options).toHaveLength(cfg.answerOptionsCount);
        expect(q.subdomain).toBe(subdomainForLevel(level));

        const correct = q.options[q.correctOptionIndex];
        expect(correct).toBeDefined();
      }
    });
  }

  it("level 1 target is always happiness, distractor always sadness", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(1, seed * 104729 + 1);
      const emotions = q.options.map((o) => o.emotion).sort();
      expect(emotions).toEqual(["happiness", "sadness"]);
      expect(q.options[q.correctOptionIndex].emotion).toBe("happiness");
    }
  });

  it("level 6 reference face emotion matches exactly one option, and that option is the correct answer", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(6, seed * 104729 + 6);
      expect(q.referenceFace).not.toBeNull();
      const matching = q.options.filter((o) => o.emotion === q.referenceFace!.emotion);
      expect(matching).toHaveLength(1);
      expect(q.options[q.correctOptionIndex].emotion).toBe(q.referenceFace!.emotion);
      // The reference character never reappears among the 4 option characters.
      expect(q.options.some((o) => o.characterId === q.referenceFace!.characterId)).toBe(false);
    }
  });

  it("level 7 always includes the confusable 'wrong' pair emotion as a distractor", () => {
    const pairs: Record<string, string> = {
      fear: "surprise",
      anger: "disgust",
      sadness: "disappointment",
      happiness: "excitement",
    };
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(7, seed * 104729 + 7);
      const correctEmotion = q.options[q.correctOptionIndex].emotion;
      const confusable = pairs[correctEmotion];
      expect(confusable).toBeDefined();
      expect(q.options.some((o) => o.emotion === confusable)).toBe(true);
    }
  });

  it("level 8 always includes a neutral distractor and uses mild intensity throughout", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(8, seed * 104729 + 8);
      expect(q.options.some((o) => o.emotion === "neutral")).toBe(true);
      expect(q.options[q.correctOptionIndex].emotion).not.toBe("neutral");
      for (const o of q.options) {
        if (o.emotion !== "neutral") expect(o.intensity).toBe("mild");
      }
    }
  });

  it("level 9 always has two distinct scene characters, neither reused among the 4 options", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(9, seed * 104729 + 9);
      const ctx = q.scenarioContext!;
      expect(ctx.leftCharacterId).not.toBe(ctx.rightCharacterId);
      const sceneIds = [ctx.leftCharacterId, ctx.rightCharacterId];
      expect(q.options.every((o) => !sceneIds.includes(o.characterId))).toBe(true);
    }
  });

  it("level 10 scenario character is never reused among the 4 options", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(10, seed * 104729 + 10);
      const ctx = q.scenarioContext!;
      expect(q.options.every((o) => o.characterId !== ctx.characterId)).toBe(true);
    }
  });

  it("character identity is reasonably balanced across the correct answer slot over many draws", () => {
    const counts = new Map<string, number>();
    for (let seed = 1; seed <= 400; seed++) {
      const q = generateQuestionForLevel(4, seed * 104729 + 4);
      const id = q.options[q.correctOptionIndex].characterId;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    // With 8 characters and 400 draws, no single character should dominate.
    expect(counts.size).toBeGreaterThan(3);
    for (const count of counts.values()) {
      expect(count).toBeLessThan(400 * 0.5);
    }
  });
});
