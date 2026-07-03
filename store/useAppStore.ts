'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Card, Category, UserProfile } from '@/types';
import { ALL_CARDS, shuffleCards, dealStandardBatch } from '@/lib/cards';

export interface CachedPhoto {
  url: string;
  credit: string;
}

interface AppState {
  // User
  user: UserProfile | null;
  setUser: (user: UserProfile) => void;
  updateUserName: (name: string) => void;
  updateUserCategories: (categories: Category[]) => void;

  // Cards — active deck
  cards: Card[];
  currentCardIndex: number;
  isLoadingCards: boolean;
  setCards: (cards: Card[]) => void;
  appendCards: (cards: Card[]) => void;
  advanceCard: () => void;
  setLoadingCards: (loading: boolean) => void;

  // Fixed card pool — shuffled per session, not persisted
  cardPool: Card[];
  poolIndex: number;
  initCardPool: () => void;
  loadEarnedCards: () => void;

  // Photo preload cache — keyed by card.id; null = "fetched, got nothing"
  photoCache: Record<string, CachedPhoto | null>;
  cachePhoto: (cardId: string, photo: CachedPhoto | null) => void;

  // Pause-screen actions
  resetCards: () => void;
  dealNextBatch: () => void;

  // Earn mechanic
  hasEarned: boolean;
  earnedTaskCompleted: boolean;
  setHasEarned: (val: boolean) => void;
  setEarnedTaskCompleted: (val: boolean) => void;

  // Flow flags
  hasSeenSavePrompt: boolean;
  setHasSeenSavePrompt: (val: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateUserName: (name) =>
        set((s) => ({ user: s.user ? { ...s.user, name } : null })),
      updateUserCategories: (categories) =>
        set((s) => ({ user: s.user ? { ...s.user, categories } : null })),

      cards: [],
      currentCardIndex: 0,
      isLoadingCards: false,
      setCards: (cards) => set({ cards, currentCardIndex: 0 }),
      appendCards: (cards) => set((s) => ({ cards: [...s.cards, ...cards] })),
      advanceCard: () => set((s) => ({ currentCardIndex: s.currentCardIndex + 1 })),
      setLoadingCards: (isLoadingCards) => set({ isLoadingCards }),

      cardPool: [],
      poolIndex: 0,
      initCardPool: () => {
        if (get().cards.length > 0) return;
        const shuffled = shuffleCards(ALL_CARDS);
        const { batch, tail } = dealStandardBatch(shuffled);
        const fullPool = [...batch, ...tail];
        set({
          cardPool: fullPool,
          poolIndex: batch.length,
          cards: batch,
          currentCardIndex: 0,
          photoCache: {}, // clear stale cache from previous session
        });
      },
      resetCards: () => set({
        cards: [],
        currentCardIndex: 0,
        cardPool: [],
        poolIndex: 0,
        photoCache: {},
      }),
      dealNextBatch: () => {
        const { cardPool, poolIndex } = get();
        const next = cardPool.slice(poolIndex, poolIndex + 8);
        if (next.length === 0) {
          // Pool exhausted — reshuffle everything
          const reshuffled = shuffleCards(ALL_CARDS);
          const { batch, tail } = dealStandardBatch(reshuffled);
          set({ cardPool: [...batch, ...tail], poolIndex: batch.length, cards: batch, currentCardIndex: 0, photoCache: {} });
        } else {
          set({ cards: next, currentCardIndex: 0, poolIndex: poolIndex + next.length, photoCache: {} });
        }
      },

      loadEarnedCards: () => {
        set((s) => {
          const next = s.cardPool.slice(s.poolIndex, s.poolIndex + 5).map((c, i) => ({
            ...c,
            warm_tint: true as const,
            ...(i === 0 ? { earned_header: "earned. here's something a little different." } : {}),
          }));
          return {
            poolIndex: s.poolIndex + 5,
            cards: [...s.cards, ...next],
          };
        });
      },

      photoCache: {},
      cachePhoto: (cardId, photo) =>
        set((s) => ({ photoCache: { ...s.photoCache, [cardId]: photo } })),

      hasEarned: false,
      earnedTaskCompleted: false,
      setHasEarned: (hasEarned) => set({ hasEarned }),
      setEarnedTaskCompleted: (earnedTaskCompleted) => set({ earnedTaskCompleted }),

      hasSeenSavePrompt: false,
      setHasSeenSavePrompt: (hasSeenSavePrompt) => set({ hasSeenSavePrompt }),
    }),
    {
      name: 'still-app-store',
      // Only persist user profile and seen flags — cards come from the fixed pool each session
      partialize: (s) => ({
        user: s.user,
        hasSeenSavePrompt: s.hasSeenSavePrompt,
      }),
    }
  )
);
