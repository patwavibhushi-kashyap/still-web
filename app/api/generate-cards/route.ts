// POST /api/generate-cards — serves cards from the fixed 40-card pool
// The feed page no longer calls this; the store handles card pool management
// directly. Kept as a server endpoint for future use.

import { NextRequest, NextResponse } from 'next/server';
import type { Card } from '@/types';
import { ALL_CARDS, shuffleCards } from '@/lib/cards';

export async function POST(request: NextRequest) {
  let batchType: string = 'standard';
  try {
    const body = await request.json();
    if (body.batchType === 'earned') batchType = 'earned';
  } catch {
    // default to standard
  }

  const shuffled = shuffleCards(ALL_CARDS);

  if (batchType === 'earned') {
    const earned: Card[] = shuffled.slice(8, 13).map((c, i) => ({
      ...c,
      warm_tint: true,
      ...(i === 0 ? { earned_header: "earned. here's something a little different." } : {}),
    }));
    return NextResponse.json({ cards: earned });
  }

  return NextResponse.json({ cards: shuffled.slice(0, 8) });
}
