import {palette} from "../components/palette";
import {colorsIdenticalQ} from "./colorsIdenticalQ";
import type {Clue} from "./gameInit";

export function getNewPaletteIndexes({
  previouslyCollectedIndexes,
  clues,
}: {
  previouslyCollectedIndexes: number[];
  clues: Clue[];
}): number[] {
  // Figure out which colors were made this game
  const colorsCreated = clues.map((clue) => clue.map(({color}) => color));

  const paletteIndexes = colorsCreated.map((colorCreated) =>
    palette.findIndex((color) => colorsIdenticalQ(color, colorCreated)),
  );

  const newPaletteIndexes = paletteIndexes.filter(
    (paletteIndex) => !previouslyCollectedIndexes.includes(paletteIndex),
  );

  return newPaletteIndexes;
}
