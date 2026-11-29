import type {Color} from "./gameInit";

export type Pattern = {
  sumSimilarityScore: number;
  similarityScores: Record<string, number>;
  officialBoardIndexes: number[];
  allBoardIndexes: number[][];
  words: Set<string>;
  colors: Color[];
};

export function determinePatternPreference(
  patternA: Pattern,
  patternB: Pattern,
): 1 | -1 {
  // prefer lower sum similarity score
  if (patternA.sumSimilarityScore < patternB.sumSimilarityScore) {
    return -1;
  } else if (patternA.sumSimilarityScore > patternB.sumSimilarityScore) {
    return 1;
  }

  // then prefer the pattern with fewer solutions that end in "s"
  const patternANumS = Array.from(patternA.words).filter((word) =>
    word.endsWith("S"),
  ).length;
  const patternBNumS = Array.from(patternB.words).filter((word) =>
    word.endsWith("S"),
  ).length;
  if (patternANumS < patternBNumS) {
    return -1;
  } else if (patternANumS > patternBNumS) {
    return 1;
  }

  // then prefer more solutions
  if (patternA.allBoardIndexes.length > patternB.allBoardIndexes.length) {
    return -1;
  } else if (
    patternA.allBoardIndexes.length < patternB.allBoardIndexes.length
  ) {
    return 1;
  }

  // then prefer the shorter pattern
  if (
    patternA.officialBoardIndexes.length < patternB.officialBoardIndexes.length
  ) {
    return -1;
  }
  return 1;
}
