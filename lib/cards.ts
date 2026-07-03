import type { Card } from '@/types';
import rawCards from '@/scripts/mock-cards.json';

export const ALL_CARDS: Card[] = rawCards as Card[];

export function shuffleCards(cards: Card[]): Card[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Draw 8 cards from the front of the shuffled pool, capping sit_with_this at 1.
// Excess sit_with_this cards are swapped for wild_fact/did_you_know from the tail.
export function dealStandardBatch(shuffled: Card[]): { batch: Card[]; tail: Card[] } {
  const batch = [...shuffled.slice(0, 8)];
  const tail = [...shuffled.slice(8)];

  let swtKept = 0;
  for (let i = 0; i < batch.length; i++) {
    if (batch[i].type !== 'sit_with_this') continue;
    if (swtKept === 0) { swtKept++; continue; }

    const repIdx = tail.findIndex(
      (c) => c.type === 'wild_fact' || c.type === 'did_you_know'
    );
    if (repIdx !== -1) {
      const [replacement] = tail.splice(repIdx, 1);
      tail.push(batch[i]);
      batch[i] = replacement;
    }
  }

  return { batch, tail };
}
