import { ref, runTransaction, onValue, get, update } from "firebase/database";

import { db } from "./firebase";
import { initializeAuth } from "./auth";

import { GAME_CONFIG, DEFAULT_ROOM_SETTINGS } from "../game/config";

import type { GameRoom, RoomPlayer, RoomSettings } from "../types/room";

import { createFateCircle, areAllPlayersReady } from "../game/fate";

function generateRoomCode(): string {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  const random = crypto.getRandomValues(
    new Uint32Array(GAME_CONFIG.ROOM_CODE_LENGTH),
  );

  return Array.from(
    random,
    (value) => characters[value % characters.length],
  ).join("");
}

function validateName(playerName: string): string {
  const name = playerName.trim();

  if (!name || name.length > 30) {
    throw new Error("Имя должно содержать от 1 до 30 символов");
  }

  return name;
}

function validatePortrait(portraitId: number) {
  if (
    !Number.isInteger(portraitId) ||
    portraitId < 0 ||
    portraitId >= GAME_CONFIG.PORTRAIT_COUNT
  ) {
    throw new Error("Некорректный портрет");
  }

  return portraitId;
}

function createPlayer(
  uid: string,
  name: string,
  portraitId: number,
): RoomPlayer {
  return {
    uid,
    name,
    portraitId: validatePortrait(portraitId),
    joinedAt: Date.now(),

    ready: false,
    readyRevision: 0,

    score: GAME_CONFIG.STARTING_SCORE,
    coins: GAME_CONFIG.STARTING_COINS,
    reputation: GAME_CONFIG.STARTING_REPUTATION,
  };
}

export async function getCurrentPlayerId() {
  const user = await initializeAuth();
  return user.uid;
}

export async function createRoom(
  playerName: string,
  portraitId = 0,
): Promise<GameRoom> {
  const name = validateName(playerName);
  const user = await initializeAuth();

  const player = createPlayer(user.uid, name, portraitId);

  for (let attempt = 0; attempt < 10; attempt++) {
    const code = generateRoomCode();

    const room: GameRoom = {
      code,
      hostId: user.uid,
      status: "lobby",
      createdAt: Date.now(),

      currentRound: 0,
      currentPlayerId: "",

      settings: {
        ...DEFAULT_ROOM_SETTINGS,
      },

      players: {
        [user.uid]: player,
      },
    };

    const roomRef = ref(db, `rooms/${code}`);

    const result = await runTransaction(
      roomRef,
      (existingRoom) => {
        if (existingRoom !== null) {
          return;
        }

        return room;
      },
      { applyLocally: false },
    );

    if (result.committed) {
      return result.snapshot.val() as GameRoom;
    }
  }

  throw new Error("Не удалось создать уникальный код комнаты");
}

export async function joinRoom(
  roomCode: string,
  playerName: string,
  portraitId = 0,
): Promise<GameRoom> {
  const name = validateName(playerName);
  const code = roomCode.trim().toUpperCase();

  validatePortrait(portraitId);

  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
    throw new Error("Некорректный код комнаты");
  }

  const user = await initializeAuth();

  const roomRef = ref(db, `rooms/${code}`);
  const snapshot = await get(roomRef);

  if (!snapshot.exists()) {
    throw new Error("Комната не найдена");
  }

  const room = snapshot.val() as GameRoom;

  if (room.players?.[user.uid]) {
    if (room.status === "lobby") {
      await update(ref(db, `rooms/${code}/players/${user.uid}`), {
        portraitId,
        ready: false,
      });

      const refreshed = await get(roomRef);

      return refreshed.val() as GameRoom;
    }

    return room;
  }

  if (room.status !== "lobby") {
    throw new Error("Игра уже началась");
  }

  const player = createPlayer(user.uid, name, portraitId);

  const playerRef = ref(db, `rooms/${code}/players/${user.uid}`);

  await runTransaction(
    playerRef,
    (existingPlayer) => {
      if (existingPlayer !== null) {
        return;
      }

      return player;
    },
    { applyLocally: false },
  );

  const updatedSnapshot = await get(roomRef);

  if (!updatedSnapshot.exists()) {
    throw new Error("Комната больше не существует");
  }

  const updatedRoom = updatedSnapshot.val() as GameRoom;

  if (!updatedRoom.players?.[user.uid]) {
    throw new Error("Не удалось подключиться к комнате");
  }

  return updatedRoom;
}

export function subscribeToRoom(
  code: string,
  callback: (room: GameRoom | null) => void,
  onError?: (error: Error) => void,
) {
  const roomRef = ref(db, `rooms/${code.trim().toUpperCase()}`);

  return onValue(
    roomRef,
    (snapshot) => {
      callback(snapshot.exists() ? (snapshot.val() as GameRoom) : null);
    },
    onError,
  );
}

export async function updateRoomSettings(
  code: string,
  settings: RoomSettings,
): Promise<void> {
  const user = await initializeAuth();

  const roomRef = ref(db, `rooms/${code}`);
  const snapshot = await get(roomRef);

  if (!snapshot.exists()) {
    throw new Error("Комната не найдена");
  }

  const room = snapshot.val() as GameRoom;

  if (room.hostId !== user.uid) {
    throw new Error("Настройки изменяет только создатель комнаты");
  }

  if (room.status !== "lobby") {
    throw new Error("После начала партии настройки заблокированы");
  }

  if (
    !Number.isInteger(settings.rounds) ||
    settings.rounds < 0 ||
    settings.rounds > GAME_CONFIG.MAX_ROUNDS
  ) {
    throw new Error("Некорректное количество кругов");
  }

  if (
    !Number.isInteger(settings.missionDuration) ||
    settings.missionDuration < GAME_CONFIG.MIN_MISSION_DURATION ||
    settings.missionDuration > GAME_CONFIG.MAX_MISSION_DURATION ||
    settings.missionDuration % 30 !== 0
  ) {
    throw new Error("Некорректная продолжительность миссии");
  }

  const settingsRef = ref(db, `rooms/${code}/settings`);

  const result = await runTransaction(
    settingsRef,
    (current: RoomSettings | null) => {
      if (!current) {
        return;
      }

      if ((current.revision ?? 0) !== (settings.revision ?? 0)) {
        return;
      }

      return {
        ...settings,
        revision: current.revision === undefined ? 0 : current.revision + 1,
      };
    },
    { applyLocally: false },
  );

  if (!result.committed) {
    throw new Error("Настройки уже изменились. Повтори действие.");
  }
}

export async function setPlayerReady(
  code: string,
  ready: boolean,
): Promise<void> {
  const user = await initializeAuth();

  const roomRef = ref(db, `rooms/${code}`);
  const snapshot = await get(roomRef);

  if (!snapshot.exists()) {
    throw new Error("Комната не найдена");
  }

  const room = snapshot.val() as GameRoom;

  if (room.status !== "lobby") {
    throw new Error("Игра уже началась");
  }

  if (!room.players?.[user.uid]) {
    throw new Error("Ты не являешься участником комнаты");
  }

  const playerRef = ref(db, `rooms/${code}/players/${user.uid}`);

  await update(playerRef, {
    ready,
    readyRevision: room.settings.revision ?? 0,
  });
}

export async function updatePlayerPortrait(
  code: string,
  portraitId: number,
): Promise<void> {
  const user = await initializeAuth();

  validatePortrait(portraitId);

  const playerRef = ref(db, `rooms/${code}/players/${user.uid}`);

  await update(playerRef, {
    portraitId,
    ready: false,
  });
}

export async function startGame(code: string): Promise<void> {
  const user = await initializeAuth();

  const roomRef = ref(db, `rooms/${code}`);

  const snapshot = await get(roomRef);

  if (!snapshot.exists()) {
    throw new Error("Комната не найдена");
  }

  const room = snapshot.val() as GameRoom;

  if (room.hostId !== user.uid) {
    throw new Error("Начать игру может только создатель круга");
  }

  if (room.status !== "lobby") {
    throw new Error("Игра уже началась");
  }

  const players = room.players || {};

  if (Object.keys(players).length < GAME_CONFIG.MIN_PLAYERS) {
    throw new Error("Необходимо минимум два участника");
  }

  if (!areAllPlayersReady(players, room.settings)) {
    throw new Error("Не все участники подтвердили готовность");
  }

  // Проверяем возможность формирования круга.
  createFateCircle(players);

  // Одновременное обновление статуса и фазы.
  await update(roomRef, {
    status: "playing",
    phase: "fate_selection",
  });
}
export async function restoreRoom(code: string, createdAt: number): Promise<GameRoom | null> {
  const user = await initializeAuth();
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return null;
  const snapshot = await get(ref(db, `rooms/${code}`));
  if (!snapshot.exists()) return null;
  const room = snapshot.val() as GameRoom;
  return room.createdAt === createdAt && room.players?.[user.uid] && room.status !== "finished" ? room : null;
}
