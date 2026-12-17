import { auth } from './firebase';
import type { GameRoom } from '../types/room';
export async function requestClock(room: GameRoom, start = false) {
 const user=auth.currentUser;if(!user)throw Error('Нет авторизации');
 const token=await user.getIdToken();const sent=Date.now();
 const res=await fetch(`https://not-by-my-will-api.ekateryna2709.workers.dev/game/adventure/${start?'start':'clock'}`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({code:room.code,createdAt:room.createdAt,round:room.currentRound,turn:room.adventure?.turn,missionId:room.adventure?.missionId}),signal:AbortSignal.timeout(15000)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Ошибка таймера');
 return {offset:Number(data.serverNow)-(sent+Date.now())/2};
}
