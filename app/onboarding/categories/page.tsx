'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { searchUnsplash } from '@/lib/unsplash';

const CHIPS: { value: Category; label: string; icon: string }[] = [
  { value: 'science_space',    label: 'science & space',    icon: '✦' },
  { value: 'people_culture',   label: 'people & culture',   icon: '◎' },
  { value: 'nature_earth',     label: 'nature & earth',     icon: '✿' },
  { value: 'philosophy_ideas', label: 'philosophy & ideas', icon: '∞' },
  { value: 'art_creativity',   label: 'art & creativity',   icon: '◇' },
  { value: 'weird_wonderful',  label: 'weird & wonderful',  icon: '✺' },
];

const LOADING_LINES = [
  "the part of your brain that isn't fried yet? this is for that part.",
  "opening this was already the good decision.",
  "no likes. no loop. just this.",
  "the internet, but slower. on purpose.",
  "you picked this over the scroll. good call.",
  "a feed that ends. imagine.",
  "not trying to keep you here. just make it worth being here.",
  "one thing at a time. what a concept.",
  "the part of your phone that isn't watching you back.",
  "stillness incoming. briefly.",
  "not a scroll. a pause.",
  "the feed that doesn't pull you under.",
];

type Phase = 'selecting' | 'loading';

export default function CategoriesPage() {
  const [selected, setSelected]     = useState<Set<Category>>(new Set());
  const [phase, setPhase]           = useState<Phase>('selecting');
  const [loadedCount, setLoadedCount] = useState(0);
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [fading, setFading]         = useState(false);

  const router = useRouter();
  const updateUserCategories = useAppStore((s) => s.updateUserCategories);
  const initCardPool         = useAppStore((s) => s.initCardPool);
  const cachePhoto           = useAppStore((s) => s.cachePhoto);

  function toggle(cat: Category) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else if (next.size < 3) {
        next.add(cat);
      }
      return next;
    });
  }

  const maxReached = selected.size >= 3;
  const canContinue = selected.size >= 1;

  async function handleContinue() {
    if (!canContinue) return;

    // Save categories and deal the card pool
    updateUserCategories(Array.from(selected));
    initCardPool();

    // Read the freshly dealt batch
    const { cards } = useAppStore.getState();
    const photoCards = cards.filter(
      (c) => c.type === 'photograph' || c.type === 'wild_fact' || c.type === 'did_you_know'
    );

    setTotalPhotos(photoCards.length);
    setLoadedCount(0);
    setPhase('loading');

    // Preload all Unsplash photos in parallel, tracking progress
    let loaded = 0;
    const preloadPhotos = Promise.all(
      photoCards.map(async (card) => {
        const query = card.unsplash_search ?? card.source_line.split(',')[0].trim();
        const result = await searchUnsplash(query);
        cachePhoto(card.id, result);
        if (result?.url) {
          await new Promise<void>((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = result.url;
          });
        }
        loaded++;
        setLoadedCount(loaded);
      })
    );

    // Loading screen shows for at least 2.5 s so the user can read the line
    const minimumWait = new Promise<void>((resolve) => setTimeout(resolve, 2500));

    await Promise.all([preloadPhotos, minimumWait]);

    // Fade out, then navigate
    setFading(true);
    setTimeout(() => router.push('/feed'), 380);
  }

  if (phase === 'loading') {
    return (
      <LoadingScreen
        loadedCount={loadedCount}
        totalPhotos={totalPhotos}
        fading={fading}
      />
    );
  }

  return (
    <main
      className="safe-top flex min-h-dvh flex-col px-7 pb-36"
      style={{ background: '#111111' }}
    >
      {/* Heading */}
      <div className="pt-10">
        <span
          className="text-white text-[52px] font-semibold leading-[1.05]"
          style={{ letterSpacing: '-2px' }}
        >
          what sparks you?
        </span>
      </div>

      {/* Subtext */}
      <p
        className="mt-4 text-[14px] leading-snug"
        style={{ color: 'rgba(255,255,255,0.42)' }}
      >
        pick up to 3 — your feed will reflect this from card one.
      </p>

      {/* Category chips — 2-column grid */}
      <div className="mt-9 grid grid-cols-2 gap-3">
        {CHIPS.map(({ value, label, icon }) => {
          const isSelected = selected.has(value);
          const isDisabled = !isSelected && maxReached;

          return (
            <button
              key={value}
              onClick={() => toggle(value)}
              className={[
                'flex flex-col items-start gap-3 rounded-2xl px-5 py-5 text-left transition-colors duration-150',
                isSelected
                  ? 'bg-white'
                  : isDisabled
                  ? 'border border-white/10 bg-white/[0.06] opacity-30'
                  : 'border border-white/10 bg-white/[0.06]',
              ].join(' ')}
            >
              <span
                className={`text-[20px] leading-none ${
                  isSelected ? 'text-[#111111]' : 'text-white/60'
                }`}
              >
                {icon}
              </span>
              <span
                className={`text-[13px] font-medium leading-snug ${
                  isSelected ? 'text-[#111111]' : 'text-white/65'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Fixed bottom continue button */}
      <div
        className="fixed bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 px-7"
        style={{
          paddingBottom: 'max(env(safe-area-inset-bottom), 36px)',
          paddingTop: '16px',
          background: '#111111',
        }}
      >
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={[
            'w-full rounded-2xl py-[17px] text-base font-medium tracking-wide transition-colors duration-150',
            canContinue
              ? 'cursor-pointer bg-white text-[#111111]'
              : 'cursor-default bg-white/[0.07] text-white/20',
          ].join(' ')}
        >
          continue
        </button>
      </div>
    </main>
  );
}

function LoadingScreen({
  loadedCount,
  totalPhotos,
  fading,
}: {
  loadedCount: number;
  totalPhotos: number;
  fading: boolean;
}) {
  const line = useMemo(
    () => LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)],
    []
  );

  const progress = totalPhotos === 0 ? 1 : loadedCount / totalPhotos;

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center"
      style={{
        background: '#F9F8F6',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.38s ease',
      }}
    >
      {/* App name */}
      <span
        className="text-[52px] font-semibold leading-none"
        style={{ letterSpacing: '-2.5px', color: '#1A1A1A' }}
      >
        still.
      </span>

      {/* Rotating line */}
      <p
        className="mt-4 max-w-[260px] text-center text-[13px] leading-[1.65]"
        style={{ color: 'rgba(26,26,26,0.38)' }}
      >
        {line}
      </p>

      {/* Progress bar — pinned to bottom */}
      <div
        className="fixed bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 px-7"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 40px)' }}
      >
        <div
          className="h-[2px] w-full overflow-hidden rounded-full"
          style={{ background: 'rgba(26,26,26,0.08)' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              background: 'rgba(26,26,26,0.28)',
              width: `${Math.round(progress * 100)}%`,
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>
    </div>
  );
}
