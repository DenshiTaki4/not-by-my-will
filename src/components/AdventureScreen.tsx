import type { GameRoom } from "../types/room";
import { getAdventureCard } from "../game/adventures";
import { getCard, DECK_CATEGORIES } from "../game/decks";
import GothicFrame from "./GothicFrame";
import "../styles/adventure.css";
const labels={profession:"Профессия",companion:"Спутник",artifact:"Артефакт",ability:"Способность",weakness:"Слабость"};
export default function AdventureScreen({room,playerId}:{room:GameRoom;playerId:string}){
 const a=room.adventure;const p=room.players[room.currentPlayerId];
 if(!a||!p)return <GothicFrame title="Призыв Оракула"><p>Ожидаем приключения…</p></GothicFrame>;
 const mine=p.uid===playerId;
 return <GothicFrame title="Призыв Оракула" className="adventure-panel"><div className="eyebrow">THE CALLING OF FATE</div><p>Круг {room.currentRound} · Ход {a.turn} / {a.order.length}</p><div className="adventure-hero"><img src={`/assets/characters/portrait-${String((p.portraitId??0)+1).padStart(2,"0")}.webp`} alt=""/><div><h2>{p.name}</h2><p>{mine?"Твой ход":"Ты наблюдаешь"} · {p.coins} монет</p></div></div><section className="adventure-mission"><div className="eyebrow">МИССИЯ</div><h2>{getAdventureCard(a.missionId)?.ru??"Миссия недоступна"}</h2></section><dl className="fate-revelation-list">{DECK_CATEGORIES.map(c=><div className="fate-revelation-row" key={c}><dt>{labels[c]}</dt><dd>{getCard(c,a.fate[c])?.ru??"—"}</dd></div>)}</dl><p>Время приключения: {Math.floor(room.settings.missionDuration/60)}:{String(room.settings.missionDuration%60).padStart(2,"0")}</p><p className="muted">Запуск рассказа появится на следующем этапе.</p></GothicFrame>;
}
