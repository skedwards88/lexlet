import type {GameState} from "./gameInit";
import {gameInit} from "./gameInit";
import {savedStateValidQ} from "./savedStateValidQ";

describe("savedStateValidQ", () => {
  const validGameState = gameInit({});

  test("fresh game state is valid", () => {
    expect(savedStateValidQ(validGameState)).toBe(true);
  });

  test("JSONified fresh game state is valid", () => {
    const JSONifiedSavedState: unknown = JSON.parse(
      JSON.stringify(validGameState),
    );

    expect(savedStateValidQ(JSONifiedSavedState)).toBe(true);
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(savedStateValidQ(input)).toBe(false);
    },
  );

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  test.each(Object.keys(validGameState) as (keyof GameState)[])(
    "missing key is invalid: %s",
    (key) => {
      const clone = structuredClone(validGameState);

      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete clone[key];
      expect(savedStateValidQ(clone)).toBe(false);
    },
  );

  test("extra key IS valid", () => {
    expect(savedStateValidQ({...validGameState, extra: 1})).toBe(true);
  });

  test("empty object is invalid", () => {
    expect(savedStateValidQ({})).toBe(false);
  });

  test.each<[string, unknown]>([
    ["seed", undefined],
    ["seed", null],
    ["seed", 123],
    ["isDaily", "true"],
    ["isDaily", undefined],
    ["isDaily", null],
    ["difficultyLevel", "3"],
    ["difficultyLevel", -3],
    ["difficultyLevel", 3.3],
    ["difficultyLevel", NaN],
    ["difficultyLevel", Infinity],
    ["difficultyLevel", null],
    ["difficultyLevel", undefined],
    ["lastInvalidWord", 5],
    ["lastInvalidWord", undefined],
    ["playedSquares", [{index: -5, color: "red", letter: "R"}]],
    ["playedSquares", [{index: 5.2, color: "red", letter: "R"}]],
    ["playedSquares", [{index: "5", color: "red", letter: "R"}]],
    ["playedSquares", [{index: NaN, color: "red", letter: "R"}]],
    ["playedSquares", [{index: null, color: "red", letter: "R"}]],
    ["playedSquares", [{index: undefined, color: "red", letter: "R"}]],
    ["playedSquares", [{index: [5], color: "red", letter: "R"}]],
    ["playedSquares", [{index: 5, color: "green", letter: "R"}]],
    ["playedSquares", [{index: 5, color: ["red"], letter: "R"}]],
    ["playedSquares", [{index: 5, color: "red", letter: "Q"}]],
    ["playedSquares", [{index: 5, color: "red", letter: "a"}]],
    ["playedSquares", [{index: 5, color: "red", letter: "1"}]],
    ["playedSquares", [{index: 5, color: "red", letter: 1}]],
    ["playedSquares", [{index: 5, color: "red", letter: ["R"]}]],
    ["playedSquares", [{index: 5, color: "red", letter: "AB"}]],
    ["playedSquares", {index: 5, color: "red", letter: "R"}],
    ["wordInProgress", "true"],
    ["wordInProgress", undefined],
    ["wordInProgress", null],
    ["isResumedFromSave", "true"],
    ["isResumedFromSave", undefined],
    ["isResumedFromSave", null],
    ["newPaletteColors", "red"],
    ["newPaletteColors", ["blue", "red"]],
    ["newPaletteColors", [["green", "red"]]],
    ["newPaletteColors", [[null, "red"]]],
    ["newPaletteColors", [[undefined, "red"]]],
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(savedStateValidQ({...validGameState, [key]: value})).toBe(false);
  });

  test.each(["ABC", ["A"], "1", 1, "a", "Q", null, undefined, true])(
    "wrong board letter type is invalid: %j",
    (value) => {
      const newBoard = structuredClone(validGameState.board);
      newBoard[1].letter = value;
      expect(savedStateValidQ({...validGameState, board: newBoard})).toBe(
        false,
      );
    },
  );

  test.each(["green", ["red"], "1", 1, "a", "Q", null, undefined, true])(
    "wrong board color type is invalid: %j",
    (value) => {
      const newBoard = structuredClone(validGameState.board);
      newBoard[1].color = value;
      expect(savedStateValidQ({...validGameState, board: newBoard})).toBe(
        false,
      );
    },
  );

  test.each(["ABC", ["A"], "1", 1, "a", "Q", null, undefined, true])(
    "wrong clue letter type is invalid: %j",
    (value) => {
      const newClues = structuredClone(validGameState.clues);
      newClues[0][0].letter = value;
      expect(savedStateValidQ({...validGameState, clues: newClues})).toBe(
        false,
      );
    },
  );

  test.each(["ABC", ["A"], "1", 1, "a", "Q", null, undefined, true])(
    "wrong clue displayedLetter type is invalid: %j",
    (value) => {
      const newClues = structuredClone(validGameState.clues);
      newClues[0][0].displayedLetter = value;
      expect(savedStateValidQ({...validGameState, clues: newClues})).toBe(
        false,
      );
    },
  );

  test.each(["green", ["red"], "1", 1, "a", "Q", null, undefined, true])(
    "wrong clue color type is invalid: %j",
    (value) => {
      const newClues = structuredClone(validGameState.clues);
      newClues[0][0].color = value;
      expect(savedStateValidQ({...validGameState, clues: newClues})).toBe(
        false,
      );
    },
  );

  test.each(["", null, undefined, "true"])(
    "wrong clue hintUsed type is invalid: %j",
    (value) => {
      const newClues = structuredClone(validGameState.clues);
      newClues[0][0].hintUsed = value;
      expect(savedStateValidQ({...validGameState, clues: newClues})).toBe(
        false,
      );
    },
  );

  test.each<[string, unknown]>([
    ["playedSquares", [{index: 5, color: "red", letter: "R"}]],
    [
      "playedSquares",
      [
        {index: 5, color: "red", letter: "R"},
        {index: 5, color: "yellow", letter: "Qu"},
      ],
    ],
    [
      "newPaletteColors",
      [
        ["red", "yellow", "red"],
        ["red", "red", "blue", "blue"],
      ],
    ],
    ["lastInvalidWord", "test"],
    ["isDaily", true],
  ])("non-initial valid values are valid: %s - %j", (key, value) => {
    expect(savedStateValidQ({...validGameState, [key]: value})).toBe(true);
  });
});
