/** Small randomisation helpers, isolated so they're easy to unit test / seed later. */

/** Fisher–Yates shuffle. Returns a new array; does not mutate the input. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Samples `count` unique items from `items` without replacement. */
export function sampleUnique<T>(items: readonly T[], count: number): T[] {
  if (count > items.length) {
    throw new Error(
      `Cannot sample ${count} unique items from a pool of ${items.length}`,
    );
  }
  return shuffle(items).slice(0, count);
}
