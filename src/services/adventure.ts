import { auth } from "./firebase";
import type { GameRoom } from "../types/room";
export async function acceptFate(room: GameRoom): Promise<void> {
 const user=auth.currentUser;if(!user)throw Error("Авторизация недоступна");
 const r=await fetch("https://not-by-my-will-api.ekateryna2709.workers.dev/game/adventure/accept",{method:"POST",headers:{Authorization:`Bearer ${await user.getIdToken()}`,"Content-Type":"application/json"},body:JSON.stringify({code:room.code,createdAt:room.createdAt}),signal:AbortSignal.timeout(20000)});
 const data=await r.json();if(!r.ok)throw Error(data.error || `HTTP ${r.status}`);
}

export async function progress(room: GameRoom, action: 'reward'|'advance'|'ready'): Promise<void> {
 const user=auth.currentUser;if(!user||!room.adventure)throw Error('Нет авторизации или хода');
 const r=await fetch('https://not-by-my-will-api.ekateryna2709.workers.dev/game/adventure/progression',{method:'POST',headers:{Authorization:`Bearer ${await user.getIdToken()}`,'Content-Type':'application/json'},body:JSON.stringify({code:room.code,createdAt:room.createdAt,round:room.currentRound,turn:room.adventure.turn,action}),signal:AbortSignal.timeout(20000)});
 const data=await r.json();if(!r.ok)throw Error(data.error||'Ошибка перехода');
}
