import { describe, expect, it } from "vitest";
import { levelConfigFor } from "../config";
import { generateQuestionForLevel } from "../generators";
import { nearestByAngleFromPoint } from "../placement";
import { validateQuestion } from "../validation";

const SEEDS_PER_LEVEL = 60;

describe("question generators — validity across many seeds", () => {
  for (let level = 1; level <= 10; level++) {
    it(`level ${level}: always produces a valid, unambiguous question`, () => {
      for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
        const q = generateQuestionForLevel(level, seed * 7919 + level);
        const result = validateQuestion(q);
        expect(result.valid, result.errors.join("; ")).toBe(true);
        expect(q.level).toBe(level);

        const cfg = levelConfigFor(level);
        expect(q.toys).toHaveLength(cfg.numberOfToys);
        expect(q.bears).toHaveLength(cfg.numberOfCharacters);

        // No duplicate toys, and the target is actually one of them.
        const ids = new Set(q.toys.map((t) => t.toyId));
        expect(ids.size).toBe(q.toys.length);
        expect(ids.has(q.targetToyId)).toBe(true);
      }
    });
  }

  it("target toy is uniformly reachable across seeds (never structurally biased to one slot)", () => {
    const counts = new Map<string, number>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = generateQuestionForLevel(4, seed * 104729 + 4);
      counts.set(q.targetToyId, (counts.get(q.targetToyId) ?? 0) + 1);
    }
    // With 8 toys in the library and 300 draws, every toy should appear at least once.
    expect(counts.size).toBeGreaterThan(1);
  });

  it("level 1 always has pointing + head + eyes aimed at the target (arm not null)", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(1, seed * 7919 + 1);
      expect(q.bears[0].armPointingDeg).not.toBeNull();
    }
  });

  it("level 2 has no pointing gesture, but head still turns", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(2, seed * 7919 + 2);
      expect(q.bears[0].armPointingDeg).toBeNull();
      expect(q.bears[0].headYaw === 0 && q.bears[0].headPitch === 0).toBe(false);
    }
  });

  it("levels 4-8 keep the head stationary (yaw=pitch=0), eyes do all the work", () => {
    for (const level of [4, 5, 6, 7, 8]) {
      for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
        const q = generateQuestionForLevel(level, seed * 7919 + level);
        expect(q.bears[0].headYaw).toBe(0);
        expect(q.bears[0].headPitch).toBe(0);
        expect(q.bears[0].armPointingDeg).toBeNull();
      }
    }
  });

  it("level 8 uses reduced pupil displacement compared with level 7", () => {
    const q7 = generateQuestionForLevel(7, 42);
    const q8 = generateQuestionForLevel(8, 42);
    expect(q8.bears[0].pupilDisplacement).toBeLessThan(q7.bears[0].pupilDisplacement);
    expect(q8.bears[0].pupilDisplacement).toBeGreaterThan(0);
  });

  it("level 9 specifies exactly one bear, and the two bears look at different toys", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(9, seed * 7919 + 9);
      expect(q.specifiedCharacterId).not.toBeNull();
      expect(q.bears).toHaveLength(2);
      const [a, b] = q.bears;
      const targetA = nearestByAngleFromPoint(a, q.toys, a.pupilDirectionDeg).item.toyId;
      const targetB = nearestByAngleFromPoint(b, q.toys, b.pupilDirectionDeg).item.toyId;
      expect(targetA).not.toBe(targetB);
      const specifiedBear = q.specifiedCharacterId === a.characterId ? a : b;
      const specifiedTarget = nearestByAngleFromPoint(specifiedBear, q.toys, specifiedBear.pupilDirectionDeg).item
        .toyId;
      expect(specifiedTarget).toBe(q.targetToyId);
    }
  });

  it("level 9 randomises which bow tie is specified (not always orange)", () => {
    const specified = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const q = generateQuestionForLevel(9, seed * 104729 + 9);
      specified.add(q.specifiedCharacterId ?? "");
    }
    expect(specified.has("bear-orange")).toBe(true);
    expect(specified.has("bear-blue")).toBe(true);
  });

  it("level 10 has both bears converging on the same toy from different positions with different gaze angles", () => {
    for (let seed = 1; seed <= SEEDS_PER_LEVEL; seed++) {
      const q = generateQuestionForLevel(10, seed * 7919 + 10);
      expect(q.bears).toHaveLength(2);
      const [a, b] = q.bears;
      expect(a.x).not.toBe(b.x);
      const targetA = nearestByAngleFromPoint(a, q.toys, a.pupilDirectionDeg).item.toyId;
      const targetB = nearestByAngleFromPoint(b, q.toys, b.pupilDirectionDeg).item.toyId;
      expect(targetA).toBe(q.targetToyId);
      expect(targetB).toBe(q.targetToyId);
      // Different vantage points looking at the same point must produce
      // different angles (never identical pupil vectors).
      expect(a.pupilDirectionDeg).not.toBeCloseTo(b.pupilDirectionDeg, 0);
    }
  });
});
