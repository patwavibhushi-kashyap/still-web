import type { Card, BatchKind, Category } from '@/types';

export interface GenerateCardsParams {
  userName: string;
  categories: Category[];
  batchType: BatchKind;
}

export interface GenerateCardsResult {
  cards: Card[];
  _mock?: boolean;
}

export async function generateCards(params: GenerateCardsParams): Promise<GenerateCardsResult> {
  const res = await fetch('/api/generate-cards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<GenerateCardsResult>;
}
