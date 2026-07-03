'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

function BookmarkIcon() {
  return (
    <svg width="22" height="26" viewBox="0 0 22 26" fill="none">
      <path
        d="M3 1h16a2 2 0 0 1 2 2v21l-10-5L1 24V3a2 2 0 0 1 2-2Z"
        stroke="rgba(26,26,26,0.28)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="15" height="18" viewBox="0 0 814 1000" fill="white">
      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 523.1 0 396.6 0 310.7c0-190.2 124-290.4 246-290.4 63 0 115.4 41.5 154.8 41.5 37.5 0 96.9-43.7 168.9-43.7 26.3 0 108.4 1.9 167.7 73.3zM554.1 88.4c-18.5-22.5-34.7-59.2-34.7-94.8 0-5.2.5-10.4 1.4-14.5 35.1 1.4 76.1 23.5 101.3 50.5 22.5 24.1 40.7 60.3 40.7 97.3 0 5.8-.5 11.5-1.4 16.4-3.8.6-7.6.9-11.4.9-32.1 0-71.3-21.7-95.9-55.8z"/>
    </svg>
  );
}

export default function SavePage() {
  const router     = useRouter();
  const resetCards = useAppStore((s) => s.resetCards);
  const [toast, setToast] = useState('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function handleMaybeLater() {
    resetCards();
    router.push('/');
  }

  return (
    <main
      className="safe-top safe-bottom flex min-h-dvh flex-col items-center justify-center px-8"
      style={{ background: 'var(--bg)' }}
    >
      <div className="flex w-full max-w-[300px] flex-col items-center gap-10">

        <BookmarkIcon />

        <div className="flex flex-col items-center gap-3 text-center">
          <h1
            className="text-[22px] font-semibold leading-snug"
            style={{ color: 'var(--text-primary)' }}
          >
            want to save your feed?
          </h1>
          <p
            className="text-[14px] leading-[1.65]"
            style={{ color: 'var(--text-secondary)' }}
          >
            your name, your picks, your card history — saved. takes 10 seconds. nothing else.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3">
          <button
            onClick={() => showToast('coming soon')}
            className="flex w-full items-center justify-center gap-3 rounded-2xl py-[16px] text-[15px] font-medium transition-colors"
            style={{
              border: '1px solid rgba(26,26,26,0.16)',
              color: 'var(--text-primary)',
              background: 'transparent',
            }}
          >
            <GoogleIcon />
            continue with Google
          </button>

          <button
            onClick={() => showToast('coming soon')}
            className="flex w-full items-center justify-center gap-3 rounded-2xl py-[16px] text-[15px] font-semibold text-white transition-colors"
            style={{ background: 'var(--text-primary)' }}
          >
            <AppleIcon />
            continue with Apple
          </button>

          <button
            onClick={handleMaybeLater}
            className="mt-1 w-full py-3 text-[14px]"
            style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            maybe later
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="pointer-events-none fixed bottom-16 left-1/2 -translate-x-1/2 rounded-xl px-5 py-3 text-[13px] text-white"
          style={{ background: 'rgba(26,26,26,0.82)', backdropFilter: 'blur(8px)' }}
        >
          {toast}
        </div>
      )}
    </main>
  );
}
