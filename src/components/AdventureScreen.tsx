import { useEffect, useState } from "react";
import { unlockAudio } from "../services/gameAudio";
import JudgmentScreen from "./JudgmentScreen";
import AdventureTimer from "./AdventureTimer";
import type { GameRoom } from "../types/room";
import { getMissionWorld } from "../game/worlds";
import { getAdventureCard } from "../game/adventures";
import { getCard, DECK_CATEGORIES } from "../game/decks";
import GothicFrame from "./GothicFrame";
import "../styles/adventure.css";
const labels={profession:"Профессия",companion:"Спутник",artifact:"Артефакт",ability:"Способность",weakness:"Слабость"};
const symbols={profession:"♛",companion:"✧",artifact:"◇",ability:"✦",weakness:"☾"};
export default function AdventureScreen({room,playerId}:{room:GameRoom;playerId:string}){
 const [muted,setMuted]=useState(()=>{try{return localStorage.getItem("nbmw.muted")==="1";}catch{return false;}});
 const [ready,setReady]=useState(false);
 useEffect(()=>{if(muted)return;let live=true;const unlock=(event:Event)=>{if(event.target instanceof Element&&event.target.closest(".adventure-sound"))return;void unlockAudio().then(ok=>{if(live&&ok)setReady(true);});};window.addEventListener("pointerdown",unlock);window.addEventListener("keydown",unlock);return()=>{live=false;window.removeEventListener("pointerdown",unlock);window.removeEventListener("keydown",unlock);};},[muted]);
 async function toggleSound(){const next=muted?false:ready;setMuted(next);try{localStorage.setItem("nbmw.muted",next?"1":"0");}catch{}if(!next)setReady(await unlockAudio());}
 const a=room.adventure;const p=room.players[room.currentPlayerId];
 if(!a||!p)return <GothicFrame title="Призыв Оракула"><p>Ожидаем приключения…</p></GothicFrame>;
 const mine=p.uid===playerId;
 const world=getMissionWorld(a.missionId);

 const panel=<div className="adventure-meta"><span>Круг {room.currentRound} · Ход {a.turn} / {a.order.length}</span><div className="adventure-meta-right"><span>◈ {room.players[playerId]?.coins??0} монет</span><button type="button" className="adventure-sound" aria-label={muted||!ready?"Включить звук":"Выключить звук"} title={muted||!ready?"Включить звук":"Выключить звук"} aria-pressed={!muted&&ready} onClick={()=>void toggleSound()}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>{muted||!ready?<path d="m16 9 5 6m0-6-5 6"/>:<><path d="M15 9q4 3 0 6"/><path d="M18 6q7 6 0 12"/></>}</svg></button></div></div>;
 if(a.sealedStory)return <>{panel}<JudgmentScreen key={`${room.code}:${room.createdAt}:${room.currentRound}:${a.turn}`} room={room} playerId={playerId}/></>;
 return <>{panel}<GothicFrame title="Испытание судьбы" className="adventure-panel"><div className="eyebrow">THE TRIAL OF FATE</div><div className="adventure-layout"><div><section className="adventure-mission"><img className="adventure-scene" src={world.image ?? "/assets/backgrounds/main.webp"} alt={world.image ? world.ru : ""} onError={e=>{const fallback="/assets/backgrounds/main.webp"; if(!e.currentTarget.src.endsWith(fallback)) e.currentTarget.src=fallback;}}/><div className="mission-copy"><div className="eyebrow">{world.image ? world.ru : "МИССИЯ"}</div><h2>{getAdventureCard(a.missionId)?.ru??"Миссия недоступна"}</h2></div></section></div><div className="adventure-side"><div className="adventure-hero"><img src={`/assets/characters/portrait-${String((p.portraitId??0)+1).padStart(2,"0")}.webp`} alt=""/><div><h2>{p.name}</h2><p>{mine?"Твой ход":"Ты наблюдаешь"}</p></div></div><dl className="fate-revelation-list">{DECK_CATEGORIES.map(c=><div className="fate-revelation-row" key={c}><dt>{symbols[c]} {labels[c]}</dt><dd>{getCard(c,a.fate[c])?.ru??"—"}</dd></div>)}</dl><AdventureTimer key={`${room.code}:${room.createdAt}:${room.currentRound}:${a.turn}`} room={room} mine={mine} muted={muted}/></div></div></GothicFrame></>;
}
