import {colorsIdenticalQ} from "./colorsIdenticalQ";
import type {Clue, Color} from "./gameInit";

export function getNewColorsFound({
  previouslyCollectedColors,
  clues,
}: {
  previouslyCollectedColors: Color[][];
  clues: Clue[];
}): Color[][] {
  // Figure out which colors were made this game
  const createdColors = clues.map((clue) => clue.map(({color}) => color));

  const newColors = createdColors.filter(
    (newColor) =>
      !previouslyCollectedColors.some((oldColor) =>
        colorsIdenticalQ(newColor, oldColor),
      ),
  );

  return newColors;
}
