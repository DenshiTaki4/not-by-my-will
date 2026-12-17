import { useEffect, useState } from "react";
import { drawFateOptions, type FateDraw } from "../game/draw";
import { DECK_CATEGORIES, getCard } from "../game/decks";
import type { GameRoom, FateCategory, PlayerFate } from "../types/room";

import { createFateCircle, getFateTarget } from "../game/fate";

import { requestFate, type FateStatus } from "../services/fate";
import { acceptFate } from "../services/adventure";
import GothicFrame from "./GothicFrame";

import "../styles/fate.css";
import "../styles/fate-options.css";
import "../styles/fate-revelation.css";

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
  const [status, setStatus] = useState<FateStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const next = await requestFate(room);
        if (!cancelled) { setStatus(old => old?.revealed || (old?.ownChoices && !next.ownChoices) ? old : next); setError(""); }
      } catch (e) { if (!cancelled) setError(String(e)); }
      if (!cancelled) timer = setTimeout(poll, 4000);
    }
    void poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [room.code, room.createdAt]);
  async function seal() {
    if (busy || !status || status.ownChoices || count !== 5 || !window.confirm("Запечатать судьбу? Изменить выбор будет невозможно.")) return;
    setBusy(true); setError("");
    try { setStatus(await requestFate(room, selected as PlayerFate)); setActive(null); }
    catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  }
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

  if (status?.ownChoices || status?.revealed) return (
    <GothicFrame title={status.revealed ? "Судьба раскрыта" : "Судьба запечатана"} className="fate-selection-panel">
      <div className="fate-ceremony">
        <div className="eyebrow">{status.revealed ? "THE REVELATION OF FATE" : "THE SEAL OF FATE"}</div>
        <img className="fate-ceremony-seal" src="/assets/ui/seal.png" alt="" />
        {status.revealed ? (
          <div className="fate-revelation">
            <p className="fate-ceremony-line">Чужая воля начертала твой путь.</p>
            {status.received && <dl className="fate-revelation-list">
              {categories.map((c, i) => <div className="fate-revelation-row" key={c.id} style={{ animationDelay: `${i * 120}ms` }}>
                <dt><span aria-hidden="true">{["♛", "✧", "◇", "✦", "☾"][i]}</span>{c.title}</dt>
                <dd>{getCard(c.id, status.received![c.id])?.ru ?? "—"}</dd>
              </div>)}
            </dl>}
            {status.received && <div className="adventure-accept">
              <button className="fate-seal-button" disabled={busy || !!room.fateAccepted?.[playerId] || room.phase !== "fate_reveal"} onClick={async () => {setBusy(true);setError("");try {await acceptFate(room);} catch(e){setError(String(e));} finally{setBusy(false);}}}>{room.fateAccepted?.[playerId] ? "Судьба принята" : busy ? "Подтверждение…" : "✦ Принять свою судьбу ✦"}</button>
              {room.fateAccepted?.[playerId] && <p>Оракул ожидает остальных странников… {Object.values(room.players).filter(p=>room.fateAccepted?.[p.uid]).length} / {Object.keys(room.players).length}</p>}
            </div>}
            {!status.received && <p>Ожидаем раскрытия характеристик…</p>}
          </div>
        ) : (
          <div className="fate-waiting">
            <p>{status.sealedIds.length} / {Object.keys(room.players).length} · Печатей</p>
            {Object.values(room.players).map(p => <p key={p.uid}>{p.name} — {status.sealedIds.includes(p.uid) ? "✦ Запечатано" : "Выбирает судьбу…"}</p>)}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </GothicFrame>
  );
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
            <button type="button" className="fate-deck-art fate-open" disabled={busy || !status} aria-expanded={active === category.id} onClick={() => setActive(active === category.id ? null : category.id)}>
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
            <button type="button" key={card.id} disabled={busy || !status} aria-pressed={selected[active] === card.id}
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

      <button className="fate-seal-button" type="button" disabled={busy || !status || count !== 5} onClick={seal}>
        {busy ? "Запечатывание…" : "✦ Запечатать судьбу ✦"}
      </button>

      {!status && <p>Связь с Оракулом…</p>}
      {error && <p role="alert">{error}</p>}
      <p className="fate-secret-note">
        Черновик сохраняется в этой вкладке. После печати выбор необратим.
      </p>
    </GothicFrame>
  );
}
