import {useState} from 'react';
import type {GameRoom} from '../types/room';
import {progress} from '../services/adventure';
import GothicFrame from './GothicFrame';
export default function CircleBreak({room,playerId}:{room:GameRoom;playerId:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const finished=room.status==='finished';const players=Object.values(room.players).sort((a,b)=>finished?b.score-a.score:a.joinedAt-b.joinedAt);
 async function ready(){setBusy(true);try{await progress(room,'ready');}catch{setError('Не удалось подтвердить. Попробуй снова.');}finally{setBusy(false);}}
 return <GothicFrame title={finished?'Итоги странствия':'Рынок судьбы'}><div className="eyebrow">{finished?'FINIS FATI':'MERCATUS FATI'} · Круг {room.currentRound}</div><p>Твой баланс: ◈ {room.players[playerId]?.coins??0} монет</p>{players.map(p=><div className="judgment-row" key={p.uid}><span>{p.name}</span><strong>{p.score} баллов · ◈ {p.coins}{!finished&&room.marketReady?.[p.uid]?' · Готов':''}</strong></div>)}{!finished&&<><p>Торговля появится на следующем этапе. Пока можно сохранить монеты и начать новый круг.</p><button className="timer-action" disabled={busy||!!room.marketReady?.[playerId]} onClick={()=>void ready()}>{room.marketReady?.[playerId]?'Ожидаем остальных':'Готов к новому кругу'}</button></>}{error&&<p role="alert">{error}</p>}</GothicFrame>;
}
