import type {Clue} from "./gameInit";
import {gameOverQ} from "./gameOverQ";

describe("gameOverQ", () => {
  test("true if all clues fully revealed", () => {
    const clues: Clue[] = [
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
    ];

    expect(gameOverQ(clues)).toBe(true);
  });

  test("false if only some clues fully revealed", () => {
    const clues: Clue[] = [
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
    ];

    expect(gameOverQ(clues)).toBe(false);
  });

  test("false if clues not revealed", () => {
    const clues: Clue[] = [
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "A",
        },
      ],
    ];

    expect(gameOverQ(clues)).toBe(false);
  });

  test("false if clues partially revealed", () => {
    const clues: Clue[] = [
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
      ],
      [
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
        {
          letter: "A",
          color: "blue",
          hintUsed: false,
          displayedLetter: "",
        },
      ],
    ];

    expect(gameOverQ(clues)).toBe(false);
  });
});
