import {colors, type Color, type GameState} from "./gameInit";
import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isArrayOfArrayOf,
  isBoolean,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import {isLetterQu} from "@skedwards88/word_logic";

// This should give a type error if I add/remove a key in the GameState type and don't update it here
const gameStateValidators: Validators<GameState> = {
  seed: (input): input is string => typeof input === "string",
  isDaily: (input): input is boolean => typeof input === "boolean",
  clueMatches: (input) => isArrayOf(input, isBoolean, false),
  isResumedFromSave: (input): input is boolean => typeof input === "boolean",
  wordInProgress: (input): input is boolean => typeof input === "boolean",
  lastInvalidWord: (input): input is string | null =>
    input === null || typeof input === "string",
  letters: (input) => isArrayOf(input, isLetterQu, false),
  difficultyLevel: isNonNegativeInteger,
  playedIndexes: (input) => isArrayOf(input, isNonNegativeInteger, true),
  newPaletteIndexes: (input) => isArrayOf(input, isNonNegativeInteger, true),
  clueIndexes: (input) => isArrayOfArrayOf(input, isNonNegativeInteger, false),
  hints: (input) => isArrayOfArrayOf(input, isBoolean, false),
  colors: (input) =>
    isArrayOf(
      input,
      (input): input is Color => (colors as readonly unknown[]).includes(input),
      false,
    ),
};

export function savedStateValidQ(input: unknown): input is GameState {
  return validateObject(input, gameStateValidators);
}
