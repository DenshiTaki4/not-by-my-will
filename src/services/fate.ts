import { auth } from './firebase';
import type { GameRoom, PlayerFate } from '../types/room';
export interface FateStatus { sealedIds: string[]; revealed: boolean; ownChoices: PlayerFate | null; received: PlayerFate | null }
export async function requestFate(room: GameRoom, choices?: PlayerFate): Promise<FateStatus> {
  const user = auth.currentUser;
  if (!user) throw new Error('Авторизация недоступна');
  const response = await fetch(`https://not-by-my-will-api.ekateryna2709.workers.dev/game/fate/${choices ? 'seal' : 'status'}`, {
    method: 'POST', headers: { Authorization: `Bearer ${await user.getIdToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({code: room.code, createdAt: room.createdAt, ...(choices ? {choices} : {})}), signal: AbortSignal.timeout(20000)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data as FateStatus;
}
