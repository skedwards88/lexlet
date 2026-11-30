import {getWordLengthsForLevel} from "./getWordLengthsForLevel";

describe("getWordLengthsForLevel", () => {
  test("Returns the min/max shape size for difficulty levels 1-7", () => {
    expect(getWordLengthsForLevel(1)).toStrictEqual([4, 4]);
    expect(getWordLengthsForLevel(2)).toStrictEqual([4, 5]);
    expect(getWordLengthsForLevel(7)).toStrictEqual([6, 7]);
  });

  test("Errors if the input is out of range", () => {
    expect(() => getWordLengthsForLevel(0)).toThrow(
      "level must be integer between 1 and 7, inclusive",
    );

    expect(() => getWordLengthsForLevel(8)).toThrow(
      "level must be integer between 1 and 7, inclusive",
    );

    expect(() => getWordLengthsForLevel(-1)).toThrow(
      "level must be integer between 1 and 7, inclusive",
    );

    expect(() => getWordLengthsForLevel(3.5)).toThrow(
      "level must be integer between 1 and 7, inclusive",
    );
  });
});
