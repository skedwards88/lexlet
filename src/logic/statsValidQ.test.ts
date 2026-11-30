import type {Stats} from "./statsInit";
import {statsInit} from "./statsInit";
import {migrateOldStats, savedStatsValidQ} from "./statsValidQ";

describe("savedStatsValidQ", () => {
  const validStats = statsInit();

  test("fresh stats state is valid", () => {
    expect(savedStatsValidQ(validStats)).toBe(true);
  });

  test("JSONified fresh stats state is valid", () => {
    const JSONifiedSavedState: unknown = JSON.parse(JSON.stringify(validStats));

    expect(savedStatsValidQ(JSONifiedSavedState)).toBe(true);
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(savedStatsValidQ(input)).toBe(false);
    },
  );

  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  test.each(Object.keys(validStats) as (keyof Stats)[])(
    "missing key is invalid: %s",
    (key) => {
      const clone = structuredClone(validStats);

      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete clone[key];
      expect(savedStatsValidQ(clone)).toBe(false);
    },
  );

  test("extra key IS valid", () => {
    expect(savedStatsValidQ({...validStats, extra: 1})).toBe(true);
  });

  test("empty object is invalid", () => {
    expect(savedStatsValidQ({})).toBe(false);
  });

  test.each<[string, unknown]>([
    ["collectedColors", "red"],
    ["collectedColors", ["blue", "red"]],
    ["collectedColors", [["green", "red"]]],
    ["collectedColors", [[null, "red"]]],
    ["collectedColors", [[undefined, "red"]]],
    ["streak", "3"],
    ["streak", -3],
    ["streak", 3.3],
    ["streak", NaN],
    ["streak", Infinity],
    ["streak", null],
    ["streak", undefined],
    ["maxStreak", "3"],
    ["maxStreak", -3],
    ["maxStreak", 3.3],
    ["maxStreak", NaN],
    ["maxStreak", Infinity],
    ["maxStreak", null],
    ["maxStreak", undefined],
    ["lastDatePlayed", undefined],
    ["lastDatePlayed", null],
    ["lastDatePlayed", 1988],
    ["lastDatePlayed", "1988"],
    ["lastDatePlayed", ""],
    ["lastDatePlayed", Date.now()],
    ["lastDatePlayed", new Date()],
    ["lastDatePlayed", "today"],
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(savedStatsValidQ({...validStats, [key]: value})).toBe(false);
  });

  test.each<[string, unknown]>([
    [
      "collectedColors",
      [
        ["red", "yellow", "red"],
        ["red", "red", "blue", "blue"],
      ],
    ],
    ["streak", 4],
    ["maxStreak", 4],
  ])("non-initial valid values are valid: %s - %j", (key, value) => {
    expect(savedStatsValidQ({...validStats, [key]: value})).toBe(true);
  });
});

describe("migrateOldStats", () => {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([{}, null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object or empty object input is just returned: %p",
    (input) => {
      expect(migrateOldStats(input)).toStrictEqual(input);
    },
  );

  test("object with collectedColors is just returned", () => {
    const input = statsInit();
    expect(migrateOldStats(input)).toStrictEqual(input);
  });

  test("object without collectedSwatchIndexes is just returned", () => {
    const input = {test: "123"};
    expect(migrateOldStats(input)).toStrictEqual(input);
  });

  test("collectedSwatchIndexes are converted, other fields are left untouched", () => {
    const input = {
      otherField: "123",
      andAnother: 456,
      collectedSwatchIndexes: [1, 2, 3],
    };

    expect(migrateOldStats(input)).toStrictEqual({
      ...input,
      collectedColors: [
        ["yellow", "red", "red"],
        ["yellow", "yellow", "red", "red", "red"],
        ["yellow", "yellow", "yellow", "red", "red", "red", "red"],
      ],
    });
  });

  test("collectedSwatchIndexes out of range ignores out of range indexes", () => {
    const input = {
      otherField: "123",
      andAnother: 456,
      collectedSwatchIndexes: [1, 2, 3, 1000],
    };

    expect(migrateOldStats(input)).toStrictEqual({
      ...input,
      collectedColors: [
        ["yellow", "red", "red"],
        ["yellow", "yellow", "red", "red", "red"],
        ["yellow", "yellow", "yellow", "red", "red", "red", "red"],
      ],
    });
  });

  test.each(["12", 12, ["12"]])(
    "collectedSwatchIndexes other than list of indexes is ignored %s",
    (value) => {
      const input = {
        otherField: "123",
        andAnother: 456,
        collectedSwatchIndexes: value,
      };
      expect(migrateOldStats(input)).toStrictEqual(input);
    },
  );

  test("empty collectedSwatchIndexes is fine", () => {
    const input = {
      otherField: "123",
      andAnother: 456,
      collectedSwatchIndexes: [],
    };

    expect(migrateOldStats(input)).toStrictEqual({
      ...input,
      collectedColors: [],
    });
  });
});
