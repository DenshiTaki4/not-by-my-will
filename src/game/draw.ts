import {
  DECKS,
  DECK_CATEGORIES,
  type DeckCategory,
  type DeckCard,
} from "./decks";
export type FateDraw = Record<DeckCategory, DeckCard[]>;
export const OPTIONS_PER_CATEGORY = 3;
// Stable per room instance and player. This is not a security boundary.
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function drawFateOptions(
  roomCode: string,
  createdAt: number,
  playerId: string,
): FateDraw {
  const result = {} as FateDraw;
  for (const category of DECK_CATEGORIES) {
    const rng = random(
      hash(JSON.stringify([roomCode, createdAt, playerId, category])),
    );
    const cards = [...DECKS[category]];
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    result[category] = cards.slice(0, OPTIONS_PER_CATEGORY);
  }
  return result;
}
