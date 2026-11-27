import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOfArrayOf,
  isIsoDateString,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {Stats} from "./statsInit";
import {isColor} from "./savedStateValidQ";

const statsValidators: Validators<Stats> = {
  lastDatePlayed: isIsoDateString,
  streak: isNonNegativeInteger,
  maxStreak: isNonNegativeInteger,
  collectedColors: (input) => isArrayOfArrayOf(input, isColor, true),
};

export function savedStatsValidQ(input: unknown): input is Stats {
  return validateObject(input, statsValidators);
}
