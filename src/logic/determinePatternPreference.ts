export type Pattern = {
  sumSimilarityScore: number;
  similarityScores: Record<string, number>;
  indexes: number[][];
  words: Set<string>;
};

export function determinePatternPreference(
  patternA: string,
  patternB: string,
  patternData: Record<string, Pattern>,
): 1 | -1 {
  if (
    patternData[patternA] === undefined ||
    patternData[patternB] === undefined
  ) {
    throw new Error("pattern missing from lookup");
  }

  // prefer lower sum similarity score
  if (
    patternData[patternA].sumSimilarityScore <
    patternData[patternB].sumSimilarityScore
  ) {
    return -1;
  } else if (
    patternData[patternA].sumSimilarityScore >
    patternData[patternB].sumSimilarityScore
  ) {
    return 1;
  }

  // then prefer the pattern with fewer solutions that end in "s"
  const patternANumS = Array.from(patternData[patternA].words).filter((word) =>
    word.endsWith("S"),
  ).length;
  const patternBNumS = Array.from(patternData[patternB].words).filter((word) =>
    word.endsWith("S"),
  ).length;
  if (patternANumS < patternBNumS) {
    return -1;
  } else if (patternANumS > patternBNumS) {
    return 1;
  }

  // then prefer more solutions
  if (
    patternData[patternA].indexes.length > patternData[patternB].indexes.length
  ) {
    return -1;
  } else if (
    patternData[patternA].indexes.length < patternData[patternB].indexes.length
  ) {
    return 1;
  }

  // then prefer the shorter pattern
  if (
    (patternData[patternA].indexes[0]?.length ?? 0) <
    (patternData[patternB].indexes[0]?.length ?? 0)
  ) {
    return -1;
  }
  return 1;
}
