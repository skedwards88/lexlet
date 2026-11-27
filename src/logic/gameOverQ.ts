import type {Clue} from "./gameInit";

export function gameOverQ(clues: Clue[]): boolean {
  return clues.every((clue) =>
    clue.every(({displayedLetter}) => displayedLetter !== ""),
  );
}
