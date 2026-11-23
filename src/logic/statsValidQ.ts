import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isIsoDateString,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {Stats} from "./statsInit";

const statsValidators: Validators<Stats> = {
  lastDatePlayed: isIsoDateString,
  streak: isNonNegativeInteger,
  maxStreak: isNonNegativeInteger,
  collectedSwatchIndexes: (input) =>
    isArrayOf(input, isNonNegativeInteger, true),
};

export function savedStatsValidQ(input: unknown): input is Stats {
  return validateObject(input, statsValidators);
}
