import type {Pattern} from "./determinePatternPreference";

export function chooseRedundantPattern(
  patternA: Pattern,
  patternB: Pattern,
): Pattern {
  // choose the pattern with the higher sum similarity score, unless they are tied
  if (patternA.sumSimilarityScore !== patternB.sumSimilarityScore) {
    return patternA.sumSimilarityScore > patternB.sumSimilarityScore
      ? patternA
      : patternB;
  }

  // otherwise, choose the pattern with fewer allBoardIndexes
  // (in case of tie, choose second pattern)
  return patternA.allBoardIndexes.length < patternB.allBoardIndexes.length
    ? patternA
    : patternB;
}
