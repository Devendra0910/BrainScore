/**
 * Seedable randomisation. A plain Math.random()-based shuffle can't be
 * reproduced later, so every level stores the numeric seed that produced
 * its grid (section 7: "Store the random seed... for reproducibility").
 */

export type RandomFn = () => number;

/** Mulberry32 — small, fast, deterministic PRNG. */
export function createSeededRandom(seed: number): RandomFn {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

/** Fisher–Yates shuffle using an injected RNG. Does not mutate the input. */
export function shuffleWithRandom<T>(items: readonly T[], rng: RandomFn): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Samples `count` unique items from `items` without replacement, using an injected RNG. */
export function sampleUniqueWithRandom<T>(
  items: readonly T[],
  count: number,
  rng: RandomFn,
): T[] {
  if (count > items.length) {
    throw new Error(
      `Cannot sample ${count} unique items from a pool of ${items.length}`,
    );
  }
  return shuffleWithRandom(items, rng).slice(0, count);
}
