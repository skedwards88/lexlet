import type {Pattern} from "./determinePatternPreference";
import {determinePatternPreference} from "./determinePatternPreference";

describe("determinePatternPreference", () => {
  const patternData: Record<string, Pattern> = {
    pattern1: {
      sumSimilarityScore: 0,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4],
      allBoardIndexes: [[1, 3, 5, 4]],
      words: new Set(["BOOK"]),
      colors: [],
    },
    pattern2: {
      sumSimilarityScore: 0,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4],
      allBoardIndexes: [
        [1, 3, 5, 4],
        [1, 3, 5, 2],
      ],
      words: new Set(["BOOK", "READ"]),
      colors: [],
    },
    pattern3: {
      sumSimilarityScore: 3.5,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4],
      allBoardIndexes: [[1, 3, 5, 4]],
      words: new Set(["BOOK"]),
      colors: [],
    },
    pattern4: {
      sumSimilarityScore: 3.5,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4],
      allBoardIndexes: [
        [1, 3, 5, 4],
        [1, 3, 5, 8],
      ],
      words: new Set(["BOOK", "WORD"]),
      colors: [],
    },
    pattern5: {
      sumSimilarityScore: 3.5,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4, 7],
      allBoardIndexes: [
        [1, 3, 5, 4, 7],
        [1, 3, 5, 4, 8],
      ],
      words: new Set(["WRITE", "LOGIC"]),
      colors: [],
    },
    pattern6: {
      sumSimilarityScore: 3.5,
      similarityScores: {},
      officialBoardIndexes: [1, 3, 5, 4, 7],
      allBoardIndexes: [
        [1, 3, 5, 4, 7],
        [1, 3, 5, 4, 8],
      ],
      words: new Set(["BOOKS", "LOGIC"]),
      colors: [],
    },
  };

  test("different similarity score", () => {
    const patternA = patternData["pattern1"];
    const patternB = patternData["pattern3"];

    if (patternA === undefined || patternB === undefined) {
      throw new Error("test fixture is missing element");
    }

    expect(determinePatternPreference(patternA, patternB)).toBe(-1);
    expect(determinePatternPreference(patternB, patternA)).toBe(1);
  });

  test("same similarity score, different number solutions", () => {
    const patternA = patternData["pattern1"];
    const patternB = patternData["pattern2"];

    if (patternA === undefined || patternB === undefined) {
      throw new Error("test fixture is missing element");
    }

    expect(determinePatternPreference(patternA, patternB)).toBe(1);
    expect(determinePatternPreference(patternB, patternA)).toBe(-1);
  });

  test("same similarity score, same number solutions, different length", () => {
    const patternA = patternData["pattern4"];
    const patternB = patternData["pattern5"];

    if (patternA === undefined || patternB === undefined) {
      throw new Error("test fixture is missing element");
    }

    expect(determinePatternPreference(patternA, patternB)).toBe(-1);
    expect(determinePatternPreference(patternB, patternA)).toBe(1);
  });

  test("same similarity score, different number 's', same number solutions, same length", () => {
    const patternA = patternData["pattern6"];
    const patternB = patternData["pattern5"];

    if (patternA === undefined || patternB === undefined) {
      throw new Error("test fixture is missing element");
    }

    expect(determinePatternPreference(patternA, patternB)).toBe(1);
    expect(determinePatternPreference(patternB, patternA)).toBe(-1);
  });

  test("can be used to sort", () => {
    const potentialPatterns = Object.values(patternData);
    potentialPatterns.sort((patternA, patternB) =>
      determinePatternPreference(patternA, patternB),
    );
    expect(potentialPatterns).toStrictEqual([
      patternData["pattern2"],
      patternData["pattern1"],
      patternData["pattern4"],
      patternData["pattern5"],
      patternData["pattern3"],
      patternData["pattern6"],
    ]);
  });
});
