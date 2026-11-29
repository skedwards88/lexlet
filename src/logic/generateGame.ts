import seedrandom from "seedrandom";
import {letterPool} from "./letterPool";
import {
  pickRandomItemFromArray,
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
import { chooseRedundantPattern } from "./chooseRedundantPattern";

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
    const replacementLetter = pickRandomItemFromArray(
      qNeighbors,
      pseudoRandomGenerator,
    );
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

    const board = letters.map((letter, index) => {
      const color = colors[index];
      // should never get hit, but required for TS
      if (color === undefined) {
        throw new Error("letters and colors different lengths");
      }
      return {letter, color};
    });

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
      const patternColors = currentIndexes.map((index) => {
        const color = colors[index];

        // Shouldn't get hit but required for TS
        if (color === undefined) {
          throw new Error("Color at index is missing");
        }

        return color;
      });

      const patternKey = patternColors.join("");

      const word = currentIndexes
        .map((index) => {
          const letter = letters[index];

          // Shouldn't get hit but required for TS
          if (letter === undefined) {
            throw new Error("Letter at index is missing");
          }
          return letter;
        })
        .join("");

      // assign the entry to a variable to make TS realize that the entry that I make actually exists when I push/add afterwards
      const data = (patternData[patternKey] ??= {
        colors: patternColors,
        words: new Set(),
        officialBoardIndexes: currentIndexes,
        allBoardIndexes: [],
        sumSimilarityScore: 0,
      });
      data.allBoardIndexes.push(currentIndexes);
      data.words.add(word);
    }

    // Now populate the sumSimilarityScore for each pattern
    // and record any pairs that have a similarity score greater than the cutoff
    const similarPairs: [Pattern, Pattern][] = [];

    const similarityCutoff = 0.75;

    const allPatterns = Object.values(patternData);
    for (const [index, patternA] of allPatterns.entries()) {
      for (const patternB of allPatterns.slice(index + 1)) {
        const maxWordSimilarityScore = getMaxWordSimilarityScore(
          Array.from(patternA.words),
          Array.from(patternB.words),
        );

        const colorSimilarityScore = getColorSimilarityScore(
          patternA.colors,
          patternB.colors,
        );

        const similarityScore = maxWordSimilarityScore + colorSimilarityScore;

        patternA.sumSimilarityScore += similarityScore;

        patternB.sumSimilarityScore += similarityScore;

        if (similarityScore > similarityCutoff) {
          similarPairs.push([patternA, patternB]);
        }
      }
    }

    const redundantPatterns = new Set<Pattern>();
    for (const [patternA, patternB] of similarPairs) {
      redundantPatterns.add(chooseRedundantPattern(patternA, patternB));
    }

    const potentialPatterns = allPatterns.filter(
      (pattern) => !redundantPatterns.has(pattern),
    );

    // If we don't have enough patterns, try again
    if (potentialPatterns.length < numClues) {
      continue;
    }

    // Order the potential patterns by similarity score (lower = better)
    // If two patterns have the same similarity score, favor the pattern with more solutions
    potentialPatterns.sort((patternA, patternB) =>
      determinePatternPreference(patternA, patternB),
    );

    // Choose the first index of the first N patterns to be the "official" solution
    clueIndexes = potentialPatterns
      .slice(0, numClues)
      .map((pattern) => pattern.officialBoardIndexes);

    // Sort by clue length so longer clues are last
    clueIndexes.sort(function (a, b) {
      return a.length - b.length;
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
