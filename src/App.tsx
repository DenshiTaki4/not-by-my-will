import { useEffect, useState } from "react";
import {
  createRoom,
  restoreRoom,
  joinRoom,
  subscribeToRoom,
  getCurrentPlayerId,
  updateRoomSettings,
  setPlayerReady,
  updatePlayerPortrait,
  startGame,
} from "./services/room";
import { isPlayerReady, areAllPlayersReady } from "./game/fate";
import CircleBreak from "./components/CircleBreak";
import AdventureScreen from "./components/AdventureScreen";
import FateSelection from "./components/FateSelection";
import RoomSettingsPanel from "./components/RoomSettingsPanel";
import type { GameRoom, RoomSettings } from "./types/room";

import AstralBackground from "./components/AstralBackground";
import OracleEye from "./components/OracleEye";
import GothicButton from "./components/GothicButton";
import GothicFrame from "./components/GothicFrame";

import "./styles/theme.css";
import "./styles/animations.css";
import "./styles/astral.css";
import "./App.css";

const portraits = Array.from(
  { length: 12 },
  (_, i) =>
    `/assets/characters/portrait-${String(i + 1).padStart(2, "0")}.webp`,
);

const SESSION_KEY = "nbmw.activeRoom.v1";
function rememberRoom(room: GameRoom | null) {
  try {
    if (room) sessionStorage.setItem(SESSION_KEY, JSON.stringify({code: room.code, createdAt: room.createdAt}));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* Storage may be unavailable. */ }
}
function readSession(): {code: string; createdAt: number} | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
    return value && typeof value.code === "string" && typeof value.createdAt === "number" ? value : null;
  } catch { return null; }
}

function App() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [activeCode, setActiveCode] = useState("");
  const [loading, setLoading] = useState(() => !!readSession());
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [portrait, setPortrait] = useState(0);
  const [portraitPicker, setPortraitPicker] = useState(false);

  const [playerId, setPlayerId] = useState("");
  const [saving, setSaving] = useState(false);
  const isHost = !!room && room.hostId === playerId;
  const me = room?.players?.[playerId];
  const ready = !!room && !!me && isPlayerReady(me, room.settings);
  const participants = Object.values(room?.players ?? {});
  const readyCount = room
    ? participants.filter((p) => isPlayerReady(p, room.settings)).length
    : 0;

  const canStart = !!room && isHost && room.status === "lobby" &&
    areAllPlayersReady(room.players ?? {}, room.settings);

  async function saveLobby(action: () => Promise<void>) {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сохранить изменения",
      );
    } finally {
      setSaving(false);
    }
  }

  function changeSettings(settings: RoomSettings) {
    if (!room || !isHost || room.status !== "lobby") return;
    void saveLobby(() => updateRoomSettings(room.code, settings));
  }

  useEffect(() => {
    const session = readSession();
    if (!session) return;
    let cancelled = false;
    async function resume() {
      try {
        const uid = await getCurrentPlayerId();
        const restored = await restoreRoom(session!.code, session!.createdAt);
        if (cancelled) return;
        if (!restored) {
          rememberRoom(null);
          setError("Сохранённая комната недоступна");
          return;
        }
        setPlayerId(uid);
        setName(restored.players[uid].name);
        setPortrait(restored.players[uid].portraitId ?? 0);
        setRoom(restored);
        setActiveCode(restored.code);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Не удалось восстановить комнату");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void resume();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!activeCode) return;

    const unsubscribe = subscribeToRoom(
      activeCode,
      (updatedRoom) => {
        setRoom(updatedRoom);

        if (!updatedRoom) {
          rememberRoom(null);
          setActiveCode("");
          setError("Комната больше не существует");
        }
      },
      (err) => setError(err.message),
    );

    return unsubscribe;
  }, [activeCode]);

  async function handleCreateRoom() {
    setLoading(true);
    setError("");

    try {
      setPlayerId(await getCurrentPlayerId());
      const newRoom = await createRoom(name, portrait);
      setRoom(newRoom);
      setActiveCode(newRoom.code);
      rememberRoom(newRoom);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания комнаты");
    } finally {
      setLoading(false);
    }
  }

  async function handleJoinRoom() {
    setLoading(true);
    setError("");

    try {
      setPlayerId(await getCurrentPlayerId());
      const existingRoom = await joinRoom(code, name, portrait);
      setRoom(existingRoom);
      setActiveCode(existingRoom.code);
      rememberRoom(existingRoom);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка подключения");
    } finally {
      setLoading(false);
    }
  }

  async function copyRoomCode() {
    if (!room) return;

    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Скопируй код комнаты вручную");
    }
  }

  function returnToMenu() {
    rememberRoom(null);
    setActiveCode("");
    setRoom(null);
    setCode("");
    setError("");
    setCopied(false);
  }

  function changePortrait(direction: number) {
    setPortrait(
      (current) => (current + direction + portraits.length) % portraits.length,
    );
  }

  return (
    <main className={`game-screen ${room ? "in-room" : ""}`}>
      <AstralBackground />

      <div className="game-container">
        <header className="game-header">
          <div className="eyebrow">THE ASTRAL ORACLE</div>

          <OracleEye size={room ? 130 : 260} active={loading || saving} />

          <h1>NOT BY MY WILL</h1>

          <p className="subtitle">Не по своей воле</p>

          <div className="ornamental-divider">
            <span />
            <b>✦</b>
            <span />
          </div>

          <p className="tagline">Судьба не спрашивает разрешения</p>
        </header>

        {!room ? (
          <div className="home-layout">
            <GothicFrame title="Твоё воплощение" className="character-panel">
              <div className="portrait-stage">
                <img
                  className="selected-portrait"
                  src={portraits[portrait]}
                  alt={`Портрет ${portrait + 1}`}
                />
              </div>

              <div className="portrait-navigation">
                <button
                  type="button"
                  onClick={() => changePortrait(-1)}
                  aria-label="Предыдущий портрет"
                  disabled={loading}
                >
                  ‹
                </button>

                <span>
                  {String(portrait + 1).padStart(2, "0")}
                  {" / "}
                  {portraits.length}
                </span>

                <button
                  type="button"
                  onClick={() => changePortrait(1)}
                  aria-label="Следующий портрет"
                  disabled={loading}
                >
                  ›
                </button>
              </div>

              <GothicButton
                variant="ghost"
                disabled={loading}
                onClick={() => setPortraitPicker(!portraitPicker)}
              >
                {portraitPicker ? "Скрыть коллекцию" : "Выбрать облик"}
              </GothicButton>

              {portraitPicker && (
                <div className="portrait-grid">
                  {portraits.map((src, index) => (
                    <button
                      key={src}
                      type="button"
                      className={
                        portrait === index
                          ? "portrait-option selected"
                          : "portrait-option"
                      }
                      aria-label={`Выбрать портрет ${index + 1}`}
                      aria-pressed={portrait === index}
                      disabled={loading}
                      onClick={() => {
                        setPortrait(index);
                        setPortraitPicker(false);
                      }}
                    >
                      <img src={src} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}

              <p className="character-caption">
                Облик выбираешь ты.
                <br />
                Твою судьбу выбирает другой.
              </p>
            </GothicFrame>

            <GothicFrame title="Врата судьбы">
              <p className="panel-intro">
                Войди в круг тех, чьи истории ещё не написаны.
              </p>

              <label htmlFor="player-name">Имя странника</label>

              <input
                id="player-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Как тебя называть?"
                maxLength={30}
                disabled={loading}
                autoComplete="nickname"
              />

              <GothicButton
                onClick={handleCreateRoom}
                disabled={loading || !name.trim()}
              >
                {loading ? "Оракул пробуждается..." : "Создать круг судьбы"}
              </GothicButton>

              <div className="separator">
                <span />
                <b>или</b>
                <span />
              </div>

              <label htmlFor="room-code">Код приглашения</label>

              <input
                id="room-code"
                className="code-input"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value
                      .toUpperCase()
                      .replace(/[^A-HJ-NP-Z2-9]/g, "")
                      .slice(0, 6),
                  )
                }
                placeholder="XXXXXX"
                maxLength={6}
                disabled={loading}
                autoComplete="off"
                spellCheck={false}
              />

              <GothicButton
                variant="astral"
                onClick={handleJoinRoom}
                disabled={loading || !name.trim() || code.length !== 6}
              >
                Принять приглашение
              </GothicButton>
            </GothicFrame>
          </div>
        ) : (room.phase === "intermission" || room.status === "finished") ? (
          <><CircleBreak key={`${room.code}:${room.currentRound}`} room={room} playerId={playerId}/><GothicButton variant="ghost" onClick={returnToMenu}>Вернуться к вратам</GothicButton></>
        ) : room.status === "playing" && room.phase === "mission" ? (
          <><AdventureScreen room={room} playerId={playerId}/><GothicButton variant="ghost" onClick={returnToMenu}>Вернуться к вратам</GothicButton></>
        ) : room.status === "playing" && (room.phase === "fate_selection" || room.phase === "fate_reveal") ? (
          <>
            {playerId ? <FateSelection room={room} playerId={playerId} /> : <p>Определяем участника...</p>}
            <GothicButton variant="ghost" onClick={() => {
              if (window.confirm("Вернуться к вратам? Ты сможешь снова войти по коду комнаты.")) returnToMenu();
            }}>Вернуться к вратам</GothicButton>
          </>
        ) : (
          <GothicFrame title="Зал судьбы" className="lobby-panel">
            <div className="eyebrow">THE CIRCLE OF FATE</div>

            <p className="muted">Код тайного собрания</p>

            <div className="room-code">{room.code}</div>

            <GothicButton variant="ghost" onClick={copyRoomCode}>
              {copied ? "Код скопирован!" : "Скопировать приглашение"}
            </GothicButton>

            <div className="connection-status">
              <span className="status-dot" />
              Комната найдена
            </div>

            <div className="section-heading">
              <h3>Участники круга</h3>

              <span className="player-count">
                {Object.keys(room.players || {}).length}
              </span>
            </div>

            <div className="player-list">
              {Object.values(room.players || {})
                .sort((a, b) => a.joinedAt - b.joinedAt)
                .map((player) => (
                  <div className="player-card" key={player.uid}>
                    <div className="player-avatar">
                      <img
                        src={portraits[player.portraitId ?? 0] ?? portraits[0]}
                        alt=""
                      />
                    </div>

                    <div className="player-info">
                      <strong>{player.name}</strong>

                      <small>
                        {player.uid === room.hostId
                          ? "Создатель круга"
                          : "Странник"}
                      </small>
                    </div>

                    <span
                      className={`lobby-ready ${isPlayerReady(player, room.settings) ? "is-ready" : ""}`}
                    >
                      {isPlayerReady(player, room.settings)
                        ? "Готов"
                        : "Ожидание"}
                    </span>
                    {player.uid === room.hostId && (
                      <span className="host-symbol">♛</span>
                    )}
                  </div>
                ))}
            </div>

            <RoomSettingsPanel
              settings={room.settings}
              isHost={isHost}
              disabled={saving || room.status !== "lobby"}
              onChange={changeSettings}
            />

            {me && room.status === "lobby" && (
              <>
                <label htmlFor="lobby-portrait">Твой облик</label>
                <select
                  id="lobby-portrait"
                  className="lobby-portrait-select"
                  value={me.portraitId ?? 0}
                  disabled={saving}
                  onChange={(event) => {
                    const id = Number(event.target.value);
                    void saveLobby(() => updatePlayerPortrait(room.code, id));
                  }}
                >
                  {portraits.map((_, index) => (
                    <option key={index} value={index}>
                      Портрет {index + 1}
                    </option>
                  ))}
                </select>
                <GothicButton
                  variant="astral"
                  disabled={saving}
                  onClick={() =>
                    void saveLobby(() => setPlayerReady(room.code, !ready))
                  }
                >
                  {saving
                    ? "Сохранение..."
                    : ready
                      ? "Отменить готовность"
                      : "Я готов"}
                </GothicButton>
              </>
            )}
            <p className="waiting-text" aria-live="polite">
              Готовы: {readyCount} из {participants.length}
              {participants.length < 2 ? " · Нужно минимум два участника" : ""}
            </p>

            {isHost && room.status === "lobby" && (
              <GothicButton
                disabled={!canStart || saving}
                onClick={() => void saveLobby(() => startGame(room.code))}
              >
                {saving ? "Сохранение..." : "Начать игру"}
              </GothicButton>
            )}

            <GothicButton
              variant="ghost"
              onClick={returnToMenu}
              disabled={saving}
            >
              Вернуться к вратам
            </GothicButton>
          </GothicFrame>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <footer className="game-footer">
          <span>✦</span>
          NOT BY MY WILL · VERSION 2.2
          <span>✦</span>
        </footer>
      </div>
    </main>
  );
}

export default App;