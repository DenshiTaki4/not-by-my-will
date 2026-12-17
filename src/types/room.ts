export type Language = "uk" | "ru" | "en";

export type RoomStatus = "lobby" | "playing" | "paused" | "finished";

export type GamePhase =
  | "lobby"
  | "fate_selection"
  | "fate_reveal"
  | "mission"
  | "evaluation"
  | "intermission"
  | "finished";

export interface RoomPlayer {
  uid: string;
  name: string;
  portraitId?: number;
  joinedAt: number;
  ready: boolean;
  readyRevision?: number;
  score: number;
  coins: number;
  reputation: number;
}

export interface RoomSettings {
  rounds: number;
  missionDuration: number;
  atmosphere: "mixed";

  marketEnabled: boolean;
  sabotageEnabled: boolean;
  tradingEnabled: boolean;
  consequencesEnabled: boolean;
  twistsEnabled: boolean;

  revision?: number;
}

export interface GameRoom {
  code: string;
  hostId: string;
  status: RoomStatus;
  phase?: GamePhase;
  createdAt: number;

  fateAccepted?: Record<string, boolean>;
  adventure?: { order: string[]; turn: number; missionId: string; usedMissionIds: string[]; fate: PlayerFate; startedAt?: number; endsAt?: number; twistId?: string; twistAt?: number; usedTwistIds?: string[]; sealedStory?: {text:string;sealedAt:number;authorId:string}; rewardGranted?: boolean; judgmentStatus?: "pending" };
  marketReady?: Record<string, boolean>;
  currentRound: number;
  currentPlayerId: string;

  settings: RoomSettings;
  players: Record<string, RoomPlayer>;
}

export interface FateAssignment {
  chooserId: string;
  targetId: string;
}

export type FateCategory =
  | "profession"
  | "companion"
  | "artifact"
  | "ability"
  | "weakness";

export interface PlayerFate {
  profession: string;
  companion: string;
  artifact: string;
  ability: string;
  weakness: string;
}
