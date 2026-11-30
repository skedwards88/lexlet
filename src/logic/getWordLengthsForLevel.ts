const levels: Record<number, [number, number]> = {
  1: [4, 4],
  2: [4, 5],
  3: [4, 6],
  4: [5, 6],
  5: [5, 6],
  6: [6, 6],
  7: [6, 7],
};

export function getWordLengthsForLevel(level: number): [number, number] {
  const wordLengths = levels[level];

  if (wordLengths === undefined) {
    throw new Error("level must be integer between 1 and 7, inclusive");
  }

  return wordLengths;
}
