import { describe, expect, it } from "vitest";
import {
  createSeededRandom,
  sampleUniqueWithRandom,
  shuffleWithRandom,
} from "../random";

describe("createSeededRandom", () => {
  it("is deterministic: the same seed always produces the same sequence", () => {
    const rngA = createSeededRandom(42);
    const rngB = createSeededRandom(42);
    const seqA = Array.from({ length: 10 }, () => rngA());
    const seqB = Array.from({ length: 10 }, () => rngB());
    expect(seqA).toEqual(seqB);
  });

  it("different seeds produce different sequences", () => {
    const rngA = createSeededRandom(1);
    const rngB = createSeededRandom(2);
    const seqA = Array.from({ length: 10 }, () => rngA());
    const seqB = Array.from({ length: 10 }, () => rngB());
    expect(seqA).not.toEqual(seqB);
  });

  it("produces values within [0, 1)", () => {
    const rng = createSeededRandom(7);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("shuffleWithRandom", () => {
  it("returns a permutation of the input (unbiased: same elements, same length)", () => {
    const items = Array.from({ length: 50 }, (_, i) => i);
    const rng = createSeededRandom(99);
    const shuffled = shuffleWithRandom(items, rng);
    expect(shuffled).toHaveLength(items.length);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
  });

  it("does not mutate the input array", () => {
    const items = [1, 2, 3, 4, 5];
    const copy = [...items];
    shuffleWithRandom(items, createSeededRandom(1));
    expect(items).toEqual(copy);
  });

  it("is reproducible given the same seed", () => {
    const items = Array.from({ length: 20 }, (_, i) => i);
    const a = shuffleWithRandom(items, createSeededRandom(123));
    const b = shuffleWithRandom(items, createSeededRandom(123));
    expect(a).toEqual(b);
  });
});

describe("sampleUniqueWithRandom", () => {
  it("returns exactly `count` unique items with no duplicates", () => {
    const items = Array.from({ length: 121 }, (_, i) => `toy_${i}`);
    const rng = createSeededRandom(5);
    const sample = sampleUniqueWithRandom(items, 36, rng);
    expect(sample).toHaveLength(36);
    expect(new Set(sample).size).toBe(36);
  });

  it("throws if asked for more items than the pool contains", () => {
    expect(() =>
      sampleUniqueWithRandom([1, 2, 3], 5, createSeededRandom(1)),
    ).toThrow();
  });

  it("can sample the entire pool (level 10: all 121 objects)", () => {
    const items = Array.from({ length: 121 }, (_, i) => `toy_${i}`);
    const sample = sampleUniqueWithRandom(items, 121, createSeededRandom(1));
    expect(sample).toHaveLength(121);
    expect(new Set(sample).size).toBe(121);
  });
});
