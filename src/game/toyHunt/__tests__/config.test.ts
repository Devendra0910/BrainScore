import { describe, expect, it } from "vitest";
import { DEFAULT_LEVELS } from "../config";

describe("DEFAULT_LEVELS", () => {
  it("matches the spec's difficulty progression table exactly: one dimension grows at a time", () => {
    const expected = [
      { level: 1, rows: 2, cols: 2, objectsDisplayed: 4, baseCumulativeScore: 10 },
      { level: 2, rows: 2, cols: 3, objectsDisplayed: 6, baseCumulativeScore: 20 },
      { level: 3, rows: 3, cols: 3, objectsDisplayed: 9, baseCumulativeScore: 30 },
      { level: 4, rows: 3, cols: 4, objectsDisplayed: 12, baseCumulativeScore: 40 },
      { level: 5, rows: 4, cols: 4, objectsDisplayed: 16, baseCumulativeScore: 50 },
      { level: 6, rows: 4, cols: 5, objectsDisplayed: 20, baseCumulativeScore: 60 },
      { level: 7, rows: 5, cols: 5, objectsDisplayed: 25, baseCumulativeScore: 70 },
      { level: 8, rows: 5, cols: 6, objectsDisplayed: 30, baseCumulativeScore: 80 },
      { level: 9, rows: 6, cols: 6, objectsDisplayed: 36, baseCumulativeScore: 90 },
      { level: 10, rows: 6, cols: 7, objectsDisplayed: 42, baseCumulativeScore: 100 },
    ];
    expect(DEFAULT_LEVELS).toEqual(expected);
  });

  it("never asks for more objects than the toy library actually has", () => {
    const TOY_LIBRARY_SIZE = 121;
    for (const level of DEFAULT_LEVELS) {
      expect(level.objectsDisplayed).toBeLessThanOrEqual(TOY_LIBRARY_SIZE);
    }
  });
});
