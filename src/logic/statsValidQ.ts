import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isArrayOfArrayOf,
  isIsoDateString,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {Stats} from "./statsInit";
import {isColor} from "./savedStateValidQ";
import {palette} from "../components/palette";

export function migrateOldStats(input: unknown): unknown {
  if (
    typeof input !== "object" ||
    input === null ||
    !("collectedSwatchIndexes" in input) ||
    "collectedColors" in input
  ) {
    return input;
  }

  const collectedSwatchIndexes = input.collectedSwatchIndexes;

  if (!isArrayOf(collectedSwatchIndexes, isNonNegativeInteger, true)) {
    return input;
  }

  const collectedColors = collectedSwatchIndexes
    .map((swatchIndex) => palette[swatchIndex])
    .filter((converted) => converted !== undefined);

  return {
    ...input,
    collectedColors,
  };
}

const statsValidators: Validators<Stats> = {
  lastDatePlayed: isIsoDateString,
  streak: isNonNegativeInteger,
  maxStreak: isNonNegativeInteger,
  collectedColors: (input) => isArrayOfArrayOf(input, isColor, true),
};

export function savedStatsValidQ(input: unknown): input is Stats {
  return validateObject(input, statsValidators);
}
