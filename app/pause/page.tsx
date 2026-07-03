'use client';

import { useRouter } from 'next/navigation';
import { useAppStore } from '@/store/useAppStore';

export default function PausePage() {
  const router        = useRouter();
  const dealNextBatch = useAppStore((s) => s.dealNextBatch);

  function handleDone() {
    router.push('/save');
  }

  function handleMore() {
    dealNextBatch();
    router.push('/feed');
  }

  return (
    <main
      className="safe-top safe-bottom flex min-h-dvh flex-col items-center justify-center px-8"
      style={{ background: 'var(--bg)' }}
    >
      <div className="flex w-full max-w-[300px] flex-col items-center gap-14">
        <p
          className="text-center font-serif text-[21px] italic leading-[1.7]"
          style={{ color: 'var(--text-primary)' }}
        >
          you've just triggered your brain's dopamine circuit 8 times. it stays active for up to an hour from now.
        </p>

        <div className="flex w-full flex-col gap-3">
          <button
            onClick={handleDone}
            className="w-full rounded-2xl py-[17px] text-[15px] font-medium transition-colors"
            style={{
              border: '1px solid rgba(26,26,26,0.16)',
              color: 'var(--text-secondary)',
              background: 'transparent',
            }}
          >
            I'm good for now
          </button>
          <button
            onClick={handleMore}
            className="w-full rounded-2xl py-[17px] text-[15px] font-semibold text-white transition-colors"
            style={{ background: 'var(--text-primary)' }}
          >
            I'd like a little more
          </button>
        </div>
      </div>
    </main>
  );
}
