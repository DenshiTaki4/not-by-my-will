import type { RoomSettings } from "../types/room";

export const GAME_CONFIG = {
  VERSION: "2.2",

  MIN_PLAYERS: 2,

  STARTING_COINS: 0,
  STARTING_SCORE: 0,
  STARTING_REPUTATION: 0,

  MAX_BASE_SCORE: 100,
  MAX_STORYTELLING_BONUS: 5,
  MAX_SCORE: 105,
  MAX_COINS_PER_MISSION: 52,

  ROOM_CODE_LENGTH: 6,

  PORTRAIT_COUNT: 12,

  MIN_MISSION_DURATION: 30,
  MAX_MISSION_DURATION: 600,
  DEFAULT_MISSION_DURATION: 120,

  MIN_ROUNDS: 1,
  MAX_ROUNDS: 100,
  UNLIMITED_ROUNDS: 0,

  TWIST_TIME_RATIO: 0.5,

  DEFAULT_LANGUAGE: "uk",
  AVAILABLE_LANGUAGES: ["uk", "ru"],
  PLANNED_LANGUAGES: ["en"],
} as const;

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  rounds: GAME_CONFIG.UNLIMITED_ROUNDS,

  missionDuration: GAME_CONFIG.DEFAULT_MISSION_DURATION,

  atmosphere: "mixed",

  marketEnabled: true,
  sabotageEnabled: true,
  tradingEnabled: true,
  consequencesEnabled: true,
  twistsEnabled: true,

  revision: 0,
};
