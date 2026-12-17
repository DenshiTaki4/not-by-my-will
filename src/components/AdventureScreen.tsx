import { useState } from "react";
import type { GameRoom } from "../types/room";
import { getMissionWorld } from "../game/worlds";
import { getAdventureCard } from "../game/adventures";
import { getCard, DECK_CATEGORIES } from "../game/decks";
import GothicFrame from "./GothicFrame";
import "../styles/adventure.css";
const labels={profession:"Профессия",companion:"Спутник",artifact:"Артефакт",ability:"Способность",weakness:"Слабость"};
const symbols={profession:"♛",companion:"✧",artifact:"◇",ability:"✦",weakness:"☾"};
function Visions({fate}:{fate:NonNullable<GameRoom["adventure"]>["fate"]}) {
 const [opened,setOpened]=useState<boolean[]>([false,false,false]);
 const hints=[`Что может заметить ${getCard("profession",fate.profession)?.ru ?? "твой герой"}, чего не заметят другие?`,`Как ${getCard("companion",fate.companion)?.ru ?? "твой спутник"} мог бы неожиданно изменить ситуацию?`,`Как использовать ${getCard("artifact",fate.artifact)?.ru ?? "артефакт"} совсем не по назначению?`];
 return <section className="visions"><div className="eyebrow">ARCANA INSPIRATIONIS</div><h3>Тайны вдохновения</h3><p>Раскрывай только по желанию.</p><div className="vision-grid">{hints.map((hint,i)=><button type="button" className={`vision-card ${opened[i]?"revealed":""}`} key={i} aria-expanded={opened[i]} onClick={()=>setOpened(old=>old.map((v,j)=>j===i?!v:v))}>{opened[i]?<><img src={`/assets/ui/${["key","lantern","armillary"][i]}.png`} alt=""/><span>{hint}</span></>:<><img src="/assets/ui/winged-eye.png" alt=""/><span>Тайна {["I","II","III"][i]}</span><small>Раскрыть</small></>}</button>)}</div></section>;
}
export default function AdventureScreen({room,playerId}:{room:GameRoom;playerId:string}){
 const a=room.adventure;const p=room.players[room.currentPlayerId];
 if(!a||!p)return <GothicFrame title="Призыв Оракула"><p>Ожидаем приключения…</p></GothicFrame>;
 const mine=p.uid===playerId;
 const world=getMissionWorld(a.missionId);
 const duration=room.settings.missionDuration;
 return <GothicFrame title="Испытание судьбы" className="adventure-panel"><div className="eyebrow">THE TRIAL OF FATE</div><div className="adventure-meta"><span>Круг {room.currentRound} · Ход {a.turn} / {a.order.length}</span><span>◈ {p.coins} монет</span></div><div className="adventure-layout"><div><section className="adventure-mission"><img className="adventure-scene" src={world.image ?? "/assets/backgrounds/main.webp"} alt={world.image ? world.ru : ""} onError={e=>{const fallback="/assets/backgrounds/main.webp"; if(!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src=fallback;}}/><div className="mission-copy"><div className="eyebrow">{world.image ? world.ru : "МИССИЯ"}</div><h2>{getAdventureCard(a.missionId)?.ru??"Миссия недоступна"}</h2></div></section>{mine&&<Visions key={`${room.code}:${room.createdAt}:${room.currentRound}:${a.turn}:${a.missionId}`} fate={a.fate}/>}</div><div className="adventure-side"><div className="adventure-hero"><img src={`/assets/characters/portrait-${String((p.portraitId??0)+1).padStart(2,"0")}.webp`} alt=""/><div><h2>{p.name}</h2><p>{mine?"Твой ход":"Ты наблюдаешь"}</p></div></div><dl className="fate-revelation-list">{DECK_CATEGORIES.map(c=><div className="fate-revelation-row" key={c}><dt>{symbols[c]} {labels[c]}</dt><dd>{getCard(c,a.fate[c])?.ru??"—"}</dd></div>)}</dl><div className="adventure-clock"><span>{Math.floor(duration/60)}:{String(duration%60).padStart(2,"0")}</span><small>TEMPUS FATI</small></div><p className="muted">Запуск рассказа появится на следующем этапе.</p></div></div></GothicFrame>;
}
