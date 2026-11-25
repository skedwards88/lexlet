import {getPlayableBoard} from "./generateGame";
import {getSeedFromDate} from "@skedwards88/shared-components/src/logic/getSeedFromDate";
import {getRandomSeed} from "@skedwards88/shared-components/src/logic/getRandomSeed";
import {getDifficultyLevelForDay} from "@skedwards88/shared-components/src/logic/getDifficultyLevelForDay";
import type {LetterQu} from "@skedwards88/word_logic";
import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import {savedStateValidQ} from "./savedStateValidQ";

export const SAVED_STATE_KEY = "lexletGameSavedState";
export const SAVED_DAILY_STATE_KEY = "lexletDailySavedState";

export const colors = ["red", "yellow", "blue"] as const;

export type Color = (typeof colors)[number];

export type GameState = {
  seed: string;
  letters: LetterQu[];
  colors: Color[];
  clueIndexes: number[][];
  clueMatches: boolean[];
  playedIndexes: number[];
  hints: boolean[][];
  lastInvalidWord: string | null;
  newPaletteIndexes: number[];
  difficultyLevel: number;
  isDaily: boolean;
  isResumedFromSave: boolean;
  wordInProgress: boolean;
};

function getWordLengthsForLevel(level: number): number[] {
  const wordLengths = [
    [4, 4],
    [4, 5],
    [4, 6],
    [5, 6],
    [5, 6],
    [6, 6],
    [6, 7],
  ];

  return wordLengths[level - 1];
}

export function gameInit({
  difficultyLevel,
  useSaved = true,
  isDaily = false,
  seed,
}: {
  difficultyLevel?: number;
  useSaved?: boolean;
  isDaily?: boolean;
  seed?: string | undefined;
}): GameState {
  let resolvedSeed = seed;

  if (isDaily) {
    resolvedSeed = getSeedFromDate();
  }

  resolvedSeed ??= getRandomSeed();

  const savedStateName = isDaily ? SAVED_DAILY_STATE_KEY : SAVED_STATE_KEY;

  const savedState = getFromStorage(savedStateName, savedStateValidQ);

  if (
    useSaved &&
    savedState != null &&
    // If daily, use the saved state if the seed matches
    // otherwise, we don't care if the seed matches
    (!isDaily || savedState.seed === resolvedSeed)
  ) {
    return {
      ...savedState,
      newPaletteIndexes: savedState.newPaletteIndexes,
      isResumedFromSave: true,
    };
  }

  const gridSize = 4;
  const numClues = 5;
  const easyMode = true;

  const resolvedDifficultyLevel = isDaily
    ? getDifficultyLevelForDay()
    : (difficultyLevel ?? savedState?.difficultyLevel ?? 3);

  const [minWordLength, maxWordLength] = getWordLengthsForLevel(
    resolvedDifficultyLevel,
  );

  const [letters, colors, clueIndexes] = getPlayableBoard({
    gridSize,
    minWordLength,
    maxWordLength,
    easyMode,
    numClues,
    seed: resolvedSeed,
  });

  const clueMatches = clueIndexes.map(() => false);
  const hints = clueIndexes.map((clue) => clue.map(() => false));

  return {
    seed: resolvedSeed,
    letters,
    colors,
    clueIndexes,
    clueMatches,
    playedIndexes: [],
    hints,
    lastInvalidWord: null,
    newPaletteIndexes: [],
    difficultyLevel: resolvedDifficultyLevel,
    isDaily,
    isResumedFromSave: false,
    wordInProgress: false,
  };
}
