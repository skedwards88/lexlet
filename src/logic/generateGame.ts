import seedrandom from "seedrandom";
import {letterPool} from "./letterPool";
import {
  pickRandomItemsFromArrayWithReplacement,
  shuffleArray,
} from "@skedwards88/word_logic";
import {findAllWordIndexes} from "@skedwards88/word_logic";
import {trie} from "./trie";
import {
  getMaxWordSimilarityScore,
  getColorSimilarityScore,
} from "./similarityScore";
import {
  determinePatternPreference,
  type Pattern,
} from "./determinePatternPreference";
import type {LetterQu} from "@skedwards88/word_logic";
import type {Board, Clue, Color} from "./gameInit";

function getLetters(
  gridSize: number,
  pseudoRandomGenerator: seedrandom.PRNG,
): LetterQu[] {
  // Given the distribution of letters in the word list
  // Choose n letters without substitution
  const shuffledLetters = shuffleArray(letterPool, pseudoRandomGenerator);
  const chosenLetters = shuffledLetters.slice(0, gridSize * gridSize);

  // If there is a "Qu" in the pool,
  // replace the letter above or below (depending on
  // the qu position) randomly with A/E/I/O
  // This skews the letter distribution a bit but
  // gives the Qu a better chance of being used
  const qNeighbors: LetterQu[] = ["A", "E", "I", "O"];
  const qIndex = chosenLetters.indexOf("Qu");
  if (qIndex > -1) {
    const replacementPosition =
      qIndex < (gridSize * gridSize) / 2
        ? qIndex + gridSize
        : qIndex - gridSize;
    const replacementLetter = shuffleArray(
      qNeighbors,
      pseudoRandomGenerator,
    )[0];
    chosenLetters[replacementPosition] = replacementLetter;
  }

  return chosenLetters;
}

function getColors(
  gridSize: number,
  pseudoRandomGenerator: seedrandom.PRNG,
): Color[] {
  const colorDistribution: Color[] = ["red", "blue", "yellow"];

  while (true) {
    // Pick "random" colors
    const colors = pickRandomItemsFromArrayWithReplacement(
      colorDistribution,
      gridSize * gridSize,
      pseudoRandomGenerator,
    );

    const colorTally = tallyItems(colors);

    // make sure that we have at least 4 of each color
    if (
      Object.values(colorTally).length >= colorDistribution.length &&
      Object.values(colorTally).some((i) => i >= 4)
    ) {
      return colors;
    }
  }
}

function tallyItems<T extends string | number>(
  items: T[] = [],
): Partial<Record<T, number>> {
  const tally: Partial<Record<T, number>> = {};
  items.forEach((item) => {
    tally[item] = (tally[item] ?? 0) + 1;
  });
  return tally;
}

export function getPlayableBoard({
  gridSize,
  minWordLength,
  maxWordLength,
  easyMode,
  numClues,
  seed,
}: {
  gridSize: number;
  minWordLength: number;
  maxWordLength: number;
  easyMode: boolean;
  numClues: number;
  seed: string;
}): [Board, Clue[]] {
  let clueIndexes: number[][] = [];

  // Create a new seedable random number generator
  const pseudoRandomGenerator = seedrandom(seed);

  while (true) {
    // Pick a random assortment of letters and colors
    const letters = getLetters(gridSize, pseudoRandomGenerator);

    // If there are more than 3 of a single letter, restart
    // (It would be more efficient to do this as we draw,
    // but it's not a big loss to just check here.)
    const letterTally = tallyItems(letters);
    if (Object.values(letterTally).some((i) => i > 3)) {
      continue;
    }

    // make sure that we have at least 4 of each color
    const colors = getColors(gridSize, pseudoRandomGenerator);

    // find all possible words
    const wordIndexes = findAllWordIndexes({
      letters,
      numColumns: gridSize,
      numRows: gridSize,
      minWordLength,
      maxWordLength,
      easyMode,
      trie,
    });
    const shuffledWordIndexes = shuffleArray(
      wordIndexes,
      pseudoRandomGenerator,
    );

    // Right now, we have a list of word indexes, many of which use the same pattern
    // Consolidate data about each pattern into a dict with the patterns as the keys
    const patternData: Record<string, Pattern> = {};
    for (const currentIndexes of shuffledWordIndexes) {
      const pattern = currentIndexes
        .map((index) => colors[index].charAt(0))
        .join("");
      const word = currentIndexes.map((index) => letters[index]).join("");
      if (!patternData[pattern]) {
        patternData[pattern] = {
          words: new Set(),
          indexes: [],
          similarityScores: {},
          sumSimilarityScore: 0,
        };
      }
      patternData[pattern].indexes.push(currentIndexes);
      patternData[pattern].words.add(word);
    }

    // For each pattern, find the similarity score compared to the other patterns
    const patterns = Object.keys(patternData);
    for (let index = 0; index < patterns.length; index++) {
      const pattern = patterns[index];
      for (
        let comparisonIndex = index + 1;
        comparisonIndex < patterns.length;
        comparisonIndex++
      ) {
        const comparisonPattern = patterns[comparisonIndex];

        const maxWordSimilarityScore = getMaxWordSimilarityScore(
          Array.from(patternData[pattern].words),
          Array.from(patternData[comparisonPattern].words),
        );

        const colorSimilarityScore = getColorSimilarityScore(
          pattern,
          comparisonPattern,
        );

        patternData[pattern].similarityScores[comparisonPattern] =
          maxWordSimilarityScore + colorSimilarityScore;
        patternData[comparisonPattern].similarityScores[pattern] =
          maxWordSimilarityScore + colorSimilarityScore;
      }

      const sumSimilarityScore = Object.values(
        patternData[pattern].similarityScores,
      ).reduce((currentSum, currentValue) => currentSum + currentValue, 0);
      patternData[pattern].sumSimilarityScore = sumSimilarityScore;
    }

    const potentialPatterns = new Set(Object.keys(patternData));
    for (const pattern in patternData) {
      for (const comparisonPattern in patternData[pattern].similarityScores) {
        // If any pattern comparisons have a similarity score greater than .75
        if (patternData[pattern].similarityScores[comparisonPattern] > 0.75) {
          // omit the pattern with the higher sum similarity score
          if (
            patternData[pattern].sumSimilarityScore >
            patternData[comparisonPattern].sumSimilarityScore
          ) {
            potentialPatterns.delete(pattern);
          } else if (
            patternData[pattern].sumSimilarityScore <
            patternData[comparisonPattern].sumSimilarityScore
          ) {
            potentialPatterns.delete(comparisonPattern);
          } else {
            // if there is a tie, omit the one with the fewer indexes (least words)
            if (
              patternData[pattern].indexes.length <
              patternData[comparisonPattern].indexes.length
            ) {
              potentialPatterns.delete(pattern);
            } else {
              // if there is still a tie, just choose one to omit
              potentialPatterns.delete(comparisonPattern);
            }
          }
        }
      }
    }

    // If we don't have enough patterns, try again
    if (potentialPatterns.size < numClues) {
      continue;
    }

    // Order the potential patterns by similarity score (lower = better)
    // If two patterns have the same similarity score, favor the pattern with more solutions
    const potentialPatternsAsArray = Array.from(potentialPatterns);
    potentialPatternsAsArray.sort((patternA, patternB) =>
      determinePatternPreference(patternA, patternB, patternData),
    );

    // Choose the first index of the first N patterns to be the "official" solution
    clueIndexes = potentialPatternsAsArray
      .slice(0, numClues)
      .map((pattern) => patternData[pattern].indexes[0]);

    // Sort by clue length so longer clues are last
    clueIndexes.sort(function (a, b) {
      return a.length - b.length;
    });

    const board = letters.map((letter, index) => {
      const color = colors[index];
      // should never get hit, but required for TS
      if (color === undefined) {
        throw new Error("letters and colors different lengths");
      }
      return {letter, color};
    });

    const clues = clueIndexes.map((innerIndexes): Clue =>
      innerIndexes.map((clueIndex) => {
        const boardValue = board[clueIndex];
        // should never get hit, but required for TS
        if (boardValue === undefined) {
          throw new Error("Attempted to access index not in board");
        }
        return {
          letter: boardValue.letter,
          displayedLetter: "",
          color: boardValue.color,
          hintUsed: false,
        };
      }),
    );

    // stop looking if got to this point
    return [board, clues];
  }
}
