import type { RoomPlayer, FateAssignment, RoomSettings } from "../types/room";

import { GAME_CONFIG } from "./config";

export function createFateCircle(
  players: Record<string, RoomPlayer>,
): FateAssignment[] {
  const orderedPlayers = Object.values(players).sort(
    (a, b) => a.joinedAt - b.joinedAt || a.uid.localeCompare(b.uid),
  );

  if (orderedPlayers.length < GAME_CONFIG.MIN_PLAYERS) {
    throw new Error("Для начала игры необходимо минимум два участника");
  }

  return orderedPlayers.map((player, index) => {
    const nextIndex = (index + 1) % orderedPlayers.length;

    return {
      chooserId: player.uid,
      targetId: orderedPlayers[nextIndex].uid,
    };
  });
}

export function getFateTarget(
  assignments: FateAssignment[],
  playerId: string,
): string | undefined {
  return assignments.find((assignment) => assignment.chooserId === playerId)
    ?.targetId;
}

export function getFateChooser(
  assignments: FateAssignment[],
  playerId: string,
): string | undefined {
  return assignments.find((assignment) => assignment.targetId === playerId)
    ?.chooserId;
}

export function getTwistTime(settings: RoomSettings): number | null {
  if (!settings.twistsEnabled) {
    return null;
  }

  return Math.floor(settings.missionDuration * GAME_CONFIG.TWIST_TIME_RATIO);
}

export function isPlayerReady(
  player: RoomPlayer,
  settings: RoomSettings,
): boolean {
  return (
    player.ready === true &&
    (player.readyRevision ?? -1) === (settings.revision ?? 0)
  );
}

export function areAllPlayersReady(
  players: Record<string, RoomPlayer>,
  settings: RoomSettings,
): boolean {
  const participants = Object.values(players);

  return (
    participants.length >= GAME_CONFIG.MIN_PLAYERS &&
    participants.every((player) => isPlayerReady(player, settings))
  );
}
