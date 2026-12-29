import { describe, expect, it } from "vitest";
import { DEFAULT_LEVELS } from "../config";

describe("DEFAULT_LEVELS", () => {
  it("matches the spec's difficulty progression table exactly", () => {
    const expected = [
      { level: 1, gridSize: 2, objectsDisplayed: 4, baseCumulativeScore: 10 },
      { level: 2, gridSize: 3, objectsDisplayed: 9, baseCumulativeScore: 20 },
      { level: 3, gridSize: 4, objectsDisplayed: 16, baseCumulativeScore: 30 },
      { level: 4, gridSize: 5, objectsDisplayed: 25, baseCumulativeScore: 40 },
      { level: 5, gridSize: 6, objectsDisplayed: 36, baseCumulativeScore: 50 },
      { level: 6, gridSize: 7, objectsDisplayed: 49, baseCumulativeScore: 60 },
      { level: 7, gridSize: 8, objectsDisplayed: 64, baseCumulativeScore: 70 },
      { level: 8, gridSize: 9, objectsDisplayed: 81, baseCumulativeScore: 80 },
      {
        level: 9,
        gridSize: 10,
        objectsDisplayed: 100,
        baseCumulativeScore: 90,
      },
      {
        level: 10,
        gridSize: 11,
        objectsDisplayed: 121,
        baseCumulativeScore: 100,
      },
    ];
    expect(DEFAULT_LEVELS).toEqual(expected);
  });

  it("level 10's grid holds the entire 121-object library", () => {
    expect(DEFAULT_LEVELS[9].objectsDisplayed).toBe(121);
  });
});
