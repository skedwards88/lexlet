import type {Board, Clue} from "./gameInit";
import {colors, type Color, type GameState} from "./gameInit";
import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isArrayOfArrayOf,
  isBoolean,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {LetterQu} from "@skedwards88/word_logic";
import {isLetterQu} from "@skedwards88/word_logic";

export function isColor(input: unknown): input is Color {
  return (colors as readonly unknown[]).includes(input);
}

function isLetterQuOrEmpty(input: unknown): input is LetterQu | "" {
  return input === "" || isLetterQu(input);
}

// This should give a type error if I add/remove a key in the GameState type and don't update it here
const gameStateValidators: Validators<GameState> = {
  seed: (input): input is string => typeof input === "string",
  isDaily: (input): input is boolean => typeof input === "boolean",
  board: (input) => isArrayOf(input, boardBoxValidQ, false),
  clues: (input) => isArrayOf(input, clueValidQ, false),
  isResumedFromSave: (input): input is boolean => typeof input === "boolean",
  wordInProgress: (input): input is boolean => typeof input === "boolean",
  lastInvalidWord: (input): input is string | null =>
    input === null || typeof input === "string",
  difficultyLevel: isNonNegativeInteger,
  playedSquares: (input) => isArrayOf(input, playedSquareValidQ, true),
  newPaletteColors: (input) => isArrayOfArrayOf(input, isColor, true),
};

const boardBoxValidators: Validators<Board[number]> = {
  letter: isLetterQu,
  color: isColor,
};

const playedSquareValidators: Validators<GameState["playedSquares"][number]> = {
  letter: isLetterQu,
  color: isColor,
  index: isNonNegativeInteger,
};

const clueBoxValidators: Validators<Clue[number]> = {
  letter: isLetterQu,
  color: isColor,
  hintUsed: isBoolean,
  displayedLetter: isLetterQuOrEmpty,
};

function boardBoxValidQ(input: unknown): input is {
  letter: LetterQu;
  color: Color;
} {
  return validateObject(input, boardBoxValidators);
}

function playedSquareValidQ(input: unknown): input is {
  letter: LetterQu;
  color: Color;
  index: number;
} {
  return validateObject(input, playedSquareValidators);
}

function clueValidQ(input: unknown): input is Clue {
  return isArrayOf(
    input,
    (input) => validateObject(input, clueBoxValidators),
    false,
  );
}

export function savedStateValidQ(input: unknown): input is GameState {
  return validateObject(input, gameStateValidators);
}
