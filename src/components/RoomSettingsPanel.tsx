import type { RoomSettings } from "../types/room";
import { GAME_CONFIG } from "../game/config";

type Props = {
  settings: RoomSettings;
  isHost: boolean;
  disabled?: boolean;
  onChange: (settings: RoomSettings) => void;
};

const mechanics = [
  ["twistsEnabled", "Сюжетные повороты"],
  ["marketEnabled", "Рынок артефактов"],
  ["sabotageEnabled", "Саботаж и интриги"],
  ["tradingEnabled", "Торговля"],
  ["consequencesEnabled", "Последствия вердиктов"],
] as const;

export default function RoomSettingsPanel({
  settings,
  isHost,
  disabled = false,
  onChange,
}: Props) {
  const locked = !isHost || disabled;

  function change(patch: Partial<RoomSettings>) {
    if (locked) return;

    onChange({
      ...settings,
      ...patch,
    });
  }

  return (
    <div className="fate-settings">
      <div className="fate-settings-heading">
        <span>✦</span>
        <h3>Законы судьбы</h3>
        <span>✦</span>
      </div>

      <p className="fate-settings-description">
        {isHost
          ? "Определи условия предстоящей партии"
          : "Условия определяет создатель круга"}
      </p>

      <div className="fate-setting-block">
        <img src="/assets/ui/hourglass.png" alt="" />

        <label htmlFor="mission-duration">Время на рассказ</label>

        <div className="fate-setting-value">
          {settings.missionDuration} сек.
        </div>

        <input
          id="mission-duration"
          type="range"
          min={GAME_CONFIG.MIN_MISSION_DURATION}
          max={GAME_CONFIG.MAX_MISSION_DURATION}
          step={30}
          value={settings.missionDuration}
          disabled={locked}
          onChange={(event) =>
            change({
              missionDuration: Number(event.target.value),
            })
          }
        />

        <div className="fate-presets">
          {[60, 90, 120, 180, 300].map((seconds) => (
            <button
              key={seconds}
              type="button"
              disabled={locked}
              aria-pressed={settings.missionDuration === seconds}
              className={settings.missionDuration === seconds ? "active" : ""}
              onClick={() =>
                change({
                  missionDuration: seconds,
                })
              }
            >
              {seconds}
            </button>
          ))}
        </div>

        {settings.twistsEnabled && (
          <small>
            Сюжетный поворот на {Math.floor(settings.missionDuration / 2)}
            -й секунде
          </small>
        )}
      </div>

      <div className="fate-setting-block">
        <img src="/assets/ui/armillary.png" alt="" />

        <label htmlFor="round-count">Количество кругов</label>

        <div className="fate-setting-value">
          {settings.rounds === 0 ? "∞" : settings.rounds}
        </div>

        <input
          id="round-count"
          type="range"
          min={0}
          max={GAME_CONFIG.MAX_ROUNDS}
          step={1}
          value={settings.rounds}
          disabled={locked}
          onChange={(event) =>
            change({
              rounds: Number(event.target.value),
            })
          }
        />

        <div className="fate-presets">
          {[1, 3, 5, 8, 10, 0].map((rounds) => (
            <button
              key={rounds}
              type="button"
              disabled={locked}
              aria-pressed={settings.rounds === rounds}
              className={settings.rounds === rounds ? "active" : ""}
              onClick={() => change({ rounds })}
            >
              {rounds === 0 ? "∞" : rounds}
            </button>
          ))}
        </div>

        <small>Один круг — одна миссия каждого участника.</small>
      </div>

      <div className="fate-mechanics">
        <h4>Дополнительные механики</h4>

        {mechanics.map(([key, label]) => (
          <label className="fate-toggle" key={key}>
            <span>{label}</span>

            <input
              type="checkbox"
              checked={settings[key]}
              disabled={locked}
              onChange={(event) =>
                change({
                  [key]: event.target.checked,
                })
              }
            />

            <span className="fate-toggle-track" aria-hidden="true" />
          </label>
        ))}
      </div>
    </div>
  );
}
