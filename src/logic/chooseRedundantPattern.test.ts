import type {Pattern} from "./determinePatternPreference";
import {chooseRedundantPattern} from "./chooseRedundantPattern";

describe("chooseRedundantPattern", () => {
  const basePattern: Pattern = {
    officialBoardIndexes: [],
    allBoardIndexes: [],
    colors: [],
    words: new Set(),
    sumSimilarityScore: 0,
  };

  test("higher sumSimilarityScore gets returned", () => {
    const patternA: Pattern = {...basePattern, sumSimilarityScore: 5};
    const patternB: Pattern = {...basePattern, sumSimilarityScore: 3};

    expect(chooseRedundantPattern(patternA, patternB)).toStrictEqual(patternA);

    expect(chooseRedundantPattern(patternB, patternA)).toStrictEqual(patternA);
  });

  test("if sumSimilarityScore equal, fewer allBoardIndexes gets returned", () => {
    const patternA: Pattern = {
      ...basePattern,
      allBoardIndexes: [
        [1, 2, 3],
        [4, 5, 6],
      ],
    };
    const patternB: Pattern = {...basePattern, allBoardIndexes: [[7, 8, 9]]};

    expect(chooseRedundantPattern(patternA, patternB)).toStrictEqual(patternB);

    expect(chooseRedundantPattern(patternB, patternA)).toStrictEqual(patternB);
  });

  test("if sumSimilarityScore equal and allBoardIndexes equal, second one gets returned", () => {
    const patternA: Pattern = {
      ...basePattern,
      allBoardIndexes: [
        [1, 2, 3],
        [4, 5, 6],
      ],
    };
    const patternB: Pattern = {
      ...basePattern,
      allBoardIndexes: [
        [7, 8, 9],
        [1, 2, 3, 4, 5, 6],
      ],
    };

    expect(chooseRedundantPattern(patternA, patternB)).toStrictEqual(patternB);

    expect(chooseRedundantPattern(patternB, patternA)).toStrictEqual(patternA);
  });
});
