import {isKnown} from "@skedwards88/word_logic";
import {checkIfNeighbors} from "@skedwards88/word_logic";
import {arraysMatchQ} from "@skedwards88/word_logic";
import type {Color} from "./gameInit";
import {gameInit, type GameState} from "./gameInit";
import {trie} from "./trie";
import {getNewColorsFound} from "./getNewColorsFound";
import {gameOverQ} from "./gameOverQ";

export type ReducerPayload =
  | {
      action: "startWord";
      playedSquare: GameState["playedSquares"][number];
    }
  | {
      action: "addLetter";
      playedSquare: GameState["playedSquares"][number];
    }
  | {
      action: "removeLetter";
      playedSquare: GameState["playedSquares"][number];
    }
  | {
      action: "hint";
      clueIndex: number;
      boxIndex: number;
      collectedColors: Color[][];
    }
  | {
      action: "endWord";
      collectedColors: Color[][];
    }
  | {
      action: "newGame";
      difficultyLevel?: number;
      isDaily?: boolean;
    };

export function gameReducer(
  currentGameState: GameState,
  payload: ReducerPayload,
): GameState {
  switch (payload.action) {
    case "startWord": {
      return {
        ...currentGameState,
        wordInProgress: true,
        playedSquares: [payload.playedSquare],
        lastInvalidWord: null,
      };
    }
    case "hint": {
      const {clueIndex, boxIndex} = payload;

      const newClues = structuredClone(currentGameState.clues);

      // This should never get hit but is required for TS
      if (newClues[clueIndex]?.[boxIndex] === undefined) {
        return currentGameState;
      }

      // If the letter is already displayed, return early
      if (newClues[clueIndex][boxIndex].displayedLetter !== "") {
        return currentGameState;
      }

      newClues[clueIndex][boxIndex].hintUsed = true;
      newClues[clueIndex][boxIndex].displayedLetter =
        newClues[clueIndex][boxIndex].letter;

      const gameIsComplete = gameOverQ(newClues);

      if (!gameIsComplete) {
        return {
          ...currentGameState,
          clues: newClues,
        };
      }

      const newPaletteColors = getNewColorsFound({
        previouslyCollectedColors: payload.collectedColors,
        clues: currentGameState.clues,
      });

      return {
        ...currentGameState,
        clues: newClues,
        newPaletteColors,
      };
    }
    case "addLetter": {
      if (!currentGameState.wordInProgress) {
        return currentGameState;
      }
      // Don't add the letter if it isn't neighboring the current sequence
      const previousIndex =
        currentGameState.playedSquares[
          currentGameState.playedSquares.length - 1
        ]?.index;

      // Shouldn't get hit but is required for TS
      if (previousIndex === undefined) {
        return currentGameState;
      }

      const isNeighboring = checkIfNeighbors({
        indexA: previousIndex,
        indexB: payload.playedSquare.index,
        numColumns: Math.sqrt(currentGameState.board.length),
        numRows: Math.sqrt(currentGameState.board.length),
      });

      if (!isNeighboring) {
        return currentGameState;
      }

      const newPlayedSquares = [
        ...currentGameState.playedSquares,
        payload.playedSquare,
      ];

      return {
        ...currentGameState,
        playedSquares: newPlayedSquares,
      };
    }
    case "removeLetter": {
      if (!currentGameState.wordInProgress) {
        return currentGameState;
      }
      // Don't remove a letter if the player didn't go back to the letter before the last letter
      let newPlayedSquares = [...currentGameState.playedSquares];
      const lastIndexPlayed =
        newPlayedSquares[newPlayedSquares.length - 2]?.index;
      if (lastIndexPlayed !== payload.playedSquare.index) {
        return currentGameState;
      }

      newPlayedSquares = currentGameState.playedSquares.slice(
        0,
        newPlayedSquares.length - 1,
      );

      return {
        ...currentGameState,
        playedSquares: newPlayedSquares,
      };
    }
    case "endWord": {
      // Since we end the word on board up or on app up (in case the user swipes off the board), we can end up calling this case twice.
      // Return early if we no longer have a word in progress.
      if (!currentGameState.playedSquares.length) {
        return currentGameState;
      }

      const word = currentGameState.playedSquares
        .map(({letter}) => letter)
        .join("")
        .toUpperCase();

      // there is a small chance that an update to the word list
      // is pushed after a game is generated for a user
      // so if the word matches one of the official solutions, consider it valid
      const officialSolutions = currentGameState.clues.map((clue) =>
        clue
          .map(({letter}) => letter)
          .join("")
          .toUpperCase(),
      );

      const matchesSolution = officialSolutions.includes(word);

      // check if word is a real word
      const {isWord} = isKnown(word, trie);
      if (!isWord && !matchesSolution) {
        return {
          ...currentGameState,
          playedSquares: [],
          wordInProgress: false,
          // store the word in the state so we can log it in the analytics to see if the dictionary should be updated
          lastInvalidWord: word.length > 3 ? word : null,
        };
      }

      const newClues = structuredClone(currentGameState.clues);

      // check if the word matches a pattern
      let foundPatternMatch = false;
      const currentColors = currentGameState.playedSquares.map(
        ({color}) => color,
      );
      for (const clue of newClues) {
        // go to the next iteration if we already have a match for the clue
        if (clue.every(({displayedLetter}) => displayedLetter !== "")) {
          continue;
        }

        const comparisonColors = clue.map(({color}) => color);

        if (arraysMatchQ(currentColors, comparisonColors)) {
          // If we found a match, indicate that the match is found
          // And also replace the clue letters with the found word
          clue.forEach((square, index) => {
            const newLetter = currentGameState.playedSquares[index]?.letter;

            // This shouldn't get hit but is required for TS
            if (newLetter === undefined) {
              throw new Error("clue and played are different lengths");
            }

            square.displayedLetter = newLetter;
          });

          foundPatternMatch = true;

          // there will only be one match, so exit early if we find one
          break;
        }
      }

      // If didn't match a pattern, can return now
      if (!foundPatternMatch) {
        return {
          ...currentGameState,
          playedSquares: [],
          wordInProgress: false,
          lastInvalidWord: null,
        };
      }

      const gameIsComplete = gameOverQ(newClues);

      if (!gameIsComplete) {
        return {
          ...currentGameState,
          playedSquares: [],
          clues: newClues,
          wordInProgress: false,
          lastInvalidWord: null,
        };
      }

      const newPaletteColors = getNewColorsFound({
        previouslyCollectedColors: payload.collectedColors,
        clues: newClues,
      });

      return {
        ...currentGameState,
        playedSquares: [],
        clues: newClues,
        wordInProgress: false,
        lastInvalidWord: null,
        newPaletteColors,
      };
    }
    case "newGame": {
      return gameInit({
        difficultyLevel:
          payload.difficultyLevel ?? currentGameState.difficultyLevel,
        isDaily: payload.isDaily ?? currentGameState.isDaily,
        seed: undefined,
        useSaved: false,
      });
    }

    default: {
      const unknownAction: never = payload;
      console.warn(
        `unknown action: ${(unknownAction as {action: string}).action}`,
      );
      return currentGameState;
    }
  }
}
