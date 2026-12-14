import { useEffect, useState } from "react";
import { drawFateOptions, type FateDraw } from "../game/draw";
import { DECKS, DECK_CATEGORIES } from "../game/decks";
import type { GameRoom, FateCategory } from "../types/room";

import { createFateCircle, getFateTarget } from "../game/fate";

import GothicFrame from "./GothicFrame";

import "../styles/fate.css";
import "../styles/fate-options.css";

type Props = {
  room: GameRoom;
  playerId: string;
};

const categories: {
  id: FateCategory;
  title: string;
}[] = [
  {
    id: "profession",
    title: "Профессия",
  },
  {
    id: "companion",
    title: "Спутник",
  },
  {
    id: "artifact",
    title: "Артефакт",
  },
  {
    id: "ability",
    title: "Способность",
  },
  {
    id: "weakness",
    title: "Слабость",
  },
];

type Choices = Partial<Record<FateCategory, string>>;
function loadDraft(key: string, room: GameRoom, playerId: string): { options: FateDraw; selected: Choices } {
  const options = drawFateOptions(room.code, room.createdAt, playerId);
  const selected: Choices = {};
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    for (const category of DECK_CATEGORIES) {
      const ids = saved?.options?.[category];
      if (Array.isArray(ids) && ids.length === 3 && new Set(ids).size === 3) {
        const cards = ids.map(id => DECKS[category].find(card => card.id === id));
        if (cards.every(card => card !== undefined)) options[category] = cards;
      }
      const choice = saved?.selected?.[category];
      if (options[category].some(card => card.id === choice)) selected[category] = choice;
    }
  } catch { /* Storage unavailable or invalid. */ }
  return { options, selected };
}
export default function FateSelection({ room, playerId }: Props) {
  const key = JSON.stringify(["nbmw.fateDraft.v1", room.code, room.createdAt, playerId]);
  return <FateDraft key={key} room={room} playerId={playerId} storageKey={key} />;
}
function FateDraft({ room, playerId, storageKey }: Props & { storageKey: string }) {
  const [draft] = useState(() => loadDraft(storageKey, room, playerId));
  const [selected, setSelected] = useState<Choices>(draft.selected);
  const [active, setActive] = useState<FateCategory | null>(null);
  const options = draft.options;
  useEffect(() => {
    try {
      const ids = Object.fromEntries(DECK_CATEGORIES.map(category => [category, options[category].map(card => card.id)]));
      sessionStorage.setItem(storageKey, JSON.stringify({ options: ids, selected }));
    } catch { /* Storage unavailable. */ }
  }, [storageKey, options, selected]);
  const count = Object.keys(selected).length;
  const assignments = createFateCircle(room.players);

  const targetId = getFateTarget(assignments, playerId);

  const target = targetId ? room.players[targetId] : undefined;

  if (!target) {
    return (
      <GothicFrame title="Круг судьбы">
        <p>Не удалось определить предназначенного тебе участника.</p>
      </GothicFrame>
    );
  }

  const portrait = String((target.portraitId ?? 0) + 1).padStart(2, "0");

  return (
    <GothicFrame title="Тайное предназначение" className="fate-selection-panel">
      <div className="eyebrow">THE CIRCLE OF FATE</div>

      <p className="fate-intro">Чужая воля становится твоей судьбой.</p>

      <div className="fate-target">
        <p>Ты определяешь судьбу</p>

        <div className="fate-target-portrait">
          <img
            src={`/assets/characters/portrait-${portrait}.webp`}
            alt={target.name}
          />
        </div>

        <h2>{target.name}</h2>

        <span>Пять решений изменят эту историю</span>
      </div>

      <div className="fate-deck-grid">
        {categories.map((category) => (
          <div className="fate-deck" key={category.id}>
            <button type="button" className="fate-deck-art fate-open" aria-expanded={active === category.id} onClick={() => setActive(active === category.id ? null : category.id)}>
              <img
                src={`/assets/cards/${category.id}.webp`}
                alt={category.title}
              />
            </button>

            <h3>{category.title}</h3>

            <small>{options[category.id].find(card => card.id === selected[category.id])?.ru ?? "Ожидает выбора"}</small>
          </div>
        ))}
      </div>

      {active && (
        <section className="fate-options" aria-label="Варианты судьбы">
          <h3>{categories.find(category => category.id === active)?.title}</h3>
          {options[active].map(card => (
            <button type="button" key={card.id} aria-pressed={selected[active] === card.id}
              onClick={() => { setSelected(previous => ({ ...previous, [active]: card.id })); setActive(null); }}>
              {card.ru}
            </button>
          ))}
          <button type="button" onClick={() => setActive(null)}>Закрыть</button>
        </section>
      )}
      <div className="fate-selection-progress">
        <span>Выбрано характеристик</span>

        <strong>{count} / 5</strong>

        <div className="fate-progress-track"><div style={{ width: `${count * 20}%`, height: "100%", background: "#c9a45d", transition: "width .3s" }} /></div>
      </div>

      <button className="fate-seal-button" type="button" disabled>
        ✦ Запечатать судьбу ✦
      </button>

      <p className="fate-secret-note">
        Черновик сохраняется в этой вкладке. Запечатывание подключим следующим обновлением.
      </p>
    </GothicFrame>
  );
}
