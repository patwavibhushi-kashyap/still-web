'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';
import { searchUnsplash } from '@/lib/unsplash';
import type { Card } from '@/types';

const TYPE_LABELS: Record<Card['type'], string> = {
  wild_fact:    'wild fact',
  photograph:   'photograph',
  hot_take:     'hot take',
  did_you_know: 'did you know',
  sit_with_this:'sit with this',
};

export default function FeedPage() {
  const router = useRouter();
  const cards            = useAppStore((s) => s.cards);
  const currentCardIndex = useAppStore((s) => s.currentCardIndex);
  const initCardPool     = useAppStore((s) => s.initCardPool);
  const advanceCard      = useAppStore((s) => s.advanceCard);

  // Photographer credit for the current photograph card; reset on every card change
  const [photoCredit, setPhotoCredit] = useState<string | null>(null);
  useEffect(() => { setPhotoCredit(null); }, [currentCardIndex]);

  useEffect(() => {
    initCardPool();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (cards.length === 0) {
    return <LoadingView />;
  }

  const card   = cards[currentCardIndex] ?? cards[0];
  const isLast = currentCardIndex >= cards.length - 1;

  function handleNext() {
    if (isLast) {
      router.push('/pause');
    } else {
      advanceCard();
    }
  }

  return (
    <>
    <style>{`@keyframes feed-fade-in{from{opacity:0}to{opacity:1}}.feed-fade-in{animation:feed-fade-in .3s ease forwards}`}</style>
    <main
      className="feed-fade-in safe-top safe-bottom flex min-h-dvh flex-col"
      style={{ background: 'var(--bg)' }}
    >
      {/* Progress bar */}
      <div className="flex gap-[3px] px-6 pt-5">
        {cards.map((_, i) => (
          <div
            key={i}
            className="h-[2px] flex-1 rounded-full transition-colors duration-300"
            style={{
              background: i <= currentCardIndex
                ? 'rgba(26,26,26,0.7)'
                : 'rgba(26,26,26,0.1)',
            }}
          />
        ))}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col px-6 pt-6 pb-4">
        {/* Earned header */}
        {card.earned_header && (
          <p
            className="mb-5 text-[11px] font-semibold uppercase tracking-[0.12em]"
            style={{ color: 'var(--accent-amber)' }}
          >
            {card.earned_header}
          </p>
        )}

        {/* Type label */}
        <p
          className="mb-5 text-[11px] font-medium uppercase tracking-[0.12em]"
          style={{ color: 'var(--text-muted)' }}
        >
          {TYPE_LABELS[card.type]}
        </p>

        {/* sit_with_this: quote centered on a warm gradient background */}
        {card.type === 'sit_with_this' ? (
          <div
            className="flex flex-1 items-center justify-center rounded-2xl px-8 py-10"
            style={{ background: 'linear-gradient(155deg, #EDE9E3 0%, #E0DAD0 100%)' }}
          >
            <p
              className="text-center font-serif text-[26px] italic leading-[1.5]"
              style={{ color: 'var(--text-primary)' }}
            >
              {card.body_text}
            </p>
          </div>

        ) : card.type === 'hot_take' ? (
          /* hot_take: text only — no visual area */
          <div className="flex flex-1 items-center justify-center">
            <p
              className="text-center font-serif text-[28px] italic leading-[1.45]"
              style={{ color: 'var(--text-primary)' }}
            >
              {card.body_text}
            </p>
          </div>

        ) : (
          /* photograph | wild_fact | did_you_know — all use real Unsplash photo */
          <>
            <PhotographVisual
              key={card.id}
              card={card}
              onCredit={card.type === 'photograph' ? setPhotoCredit : () => {}}
            />
            <p className="text-[19px] font-normal leading-[1.6]" style={{ color: 'var(--text-primary)' }}>
              {card.body_text}
            </p>
            {card.type === 'photograph' ? (
              (photoCredit ?? card.source_line) ? (
                <p className="mt-3 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {photoCredit ?? card.source_line}
                </p>
              ) : null
            ) : (
              card.source_line ? (
                <p className="mt-3 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {card.source_line}
                </p>
              ) : null
            )}
          </>
        )}
      </div>

      {/* Bottom actions */}
      <div className="flex gap-3 px-6 pb-6">
        <button
          onClick={() => router.push('/breathe')}
          className="rounded-2xl px-6 py-4 text-[14px] font-medium"
          style={{
            border: '1px solid rgba(26,26,26,0.12)',
            color: 'var(--text-secondary)',
          }}
        >
          breathe
        </button>
        <button
          onClick={handleNext}
          className="flex-1 rounded-2xl py-4 text-[14px] font-semibold text-white"
          style={{ background: 'var(--text-primary)' }}
        >
          next →
        </button>
      </div>
    </main>
    </>
  );
}

function PhotographVisual({
  card,
  onCredit,
}: {
  card: Card;
  onCredit: (credit: string | null) => void;
}) {
  // Lazy-init from the preload cache so the first render is already in 'done' state
  // (no loading skeleton flash). key={card.id} on the parent ensures a clean remount
  // when the card changes, so this lazy init runs fresh for every card.
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => {
    const c = useAppStore.getState().photoCache[card.id];
    return c?.url ?? null;
  });
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>(() => {
    const c = useAppStore.getState().photoCache[card.id];
    return c !== undefined ? (c ? 'done' : 'error') : 'loading';
  });

  useEffect(() => {
    const cached = useAppStore.getState().photoCache[card.id];

    if (cached !== undefined) {
      // Photo was preloaded — apply credit and exit
      if (cached) {
        setPhotoUrl(cached.url);
        onCredit(cached.credit);
        setStatus('done');
      } else {
        setStatus('error');
      }
      return;
    }

    // Not preloaded (returning user / direct navigation) — fetch live
    let cancelled = false;
    setPhotoUrl(null);
    setStatus('loading');
    onCredit(null);

    const query = card.unsplash_search ?? card.source_line.split(',')[0].trim();
    searchUnsplash(query).then((result) => {
      if (cancelled) return;
      if (result) {
        setPhotoUrl(result.url);
        onCredit(result.credit);
        setStatus('done');
      } else {
        setStatus('error');
      }
    });

    return () => { cancelled = true; };
  }, [card.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'done' && photoUrl) {
    return (
      <div className="mb-6 flex flex-1 flex-col overflow-hidden rounded-2xl" style={{ minHeight: '160px' }}>
        <img src={photoUrl} alt="" className="block min-h-0 w-full flex-1 object-cover" />
      </div>
    );
  }

  const bg = card.warm_tint ? '#FDF6EC' : '#EEECEA';

  if (status === 'loading') {
    return (
      <div
        className="mb-6 flex flex-1 items-center justify-center rounded-2xl"
        style={{ background: bg, minHeight: '160px' }}
      >
        <div className="h-3 w-28 animate-pulse rounded-full" style={{ background: 'rgba(26,26,26,0.1)' }} />
      </div>
    );
  }

  // Error fallback — neutral placeholder
  return (
    <div
      className="mb-6 flex flex-1 items-center justify-center rounded-2xl"
      style={{ background: bg, minHeight: '160px' }}
    />
  );
}

function LoadingView() {
  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center"
      style={{ background: '#111111' }}
    >
      <span
        className="text-white text-[46px] font-semibold leading-none"
        style={{ letterSpacing: '-2px' }}
      >
        still.
      </span>
      <div
        className="dot-pulse mt-8 h-[6px] w-[6px] rounded-full"
        style={{ background: 'rgba(255,255,255,0.6)' }}
      />
    </main>
  );
}
