'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

function getAffirmation(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good morning. Before the noise starts — here's something worth your attention.";
  if (h >= 12 && h < 18) return "Your brain's been sprinting. This is the slow lane.";
  if (h >= 18 && h < 22) return "You've seen enough today. This is different.";
  return "Still awake? Let's make it worth it.";
}

export default function OnboardingNamePage() {
  const [name, setName] = useState('');
  const router = useRouter();
  const setUser = useAppStore((s) => s.setUser);

  const canContinue = name.trim().length >= 2;

  function handleContinue() {
    if (!canContinue) return;
    setUser({ id: null, name: name.trim(), categories: [], is_anonymous: true });
    router.push('/onboarding/categories');
  }

  return (
    <main
      className="safe-top flex min-h-dvh flex-col px-7 pb-36"
      style={{ background: '#111111' }}
    >
      {/* 1. "still." — larger, owns the top */}
      <div className="pt-10">
        <span
          className="text-white text-[72px] font-semibold leading-none"
          style={{ letterSpacing: '-3px' }}
        >
          still.
        </span>
      </div>

      {/* 2. Affirmation card — generous vertical breathing room */}
      <div
        className="mt-12 rounded-2xl px-6 py-6"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.09)',
        }}
      >
        <p
          className="text-[15px] leading-[1.7]"
          style={{ color: 'rgba(255,255,255,0.55)' }}
          suppressHydrationWarning
        >
          {getAffirmation()}
        </p>
      </div>

      {/* Input — flows in the document, above the fixed button */}
      <div className="mt-auto pt-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
          placeholder="what should we call you?"
          autoComplete="given-name"
          autoCapitalize="words"
          spellCheck={false}
          className="w-full bg-transparent text-[22px] font-light text-white outline-none placeholder:text-white/25"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.18)',
            paddingBottom: '10px',
          }}
        />
      </div>

      {/* 3. Continue button — fixed to the bottom, thumb-reachable */}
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
