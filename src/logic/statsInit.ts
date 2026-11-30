import type {Color} from "./gameInit";
import {migrateOldStats, savedStatsValidQ} from "./statsValidQ";
import {updateStatStreaks} from "./updateStatStreaks";
import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";

export const SAVED_STATS_KEY = "lexletStats";

export type Stats = {
  // last date played (to calculate streak)
  lastDatePlayed: string;
  // consecutive days played
  streak: number;
  // max consecutive days played
  maxStreak: number;
  // colors collected
  collectedColors: Color[][];
};

export function statsInit(): Stats {
  const savedStats = getFromStorage(
    SAVED_STATS_KEY,
    savedStatsValidQ,
    migrateOldStats,
  );

  if (savedStats) {
    // If stats are saved, use them
    return {
      ...savedStats,
      ...updateStatStreaks(savedStats),
    };
  }
  return {
    lastDatePlayed: new Date().toISOString(),
    streak: 1,
    maxStreak: 1,
    collectedColors: [],
  };
}
