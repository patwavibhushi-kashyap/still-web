'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const WORDS = ["you're here.", "all good.", "let go.", "still.", "just this.", "nowhere to be."];

const FLOATERS = [
  { dx: '-30px', rot: '-20deg', delay: '0s'   },
  { dx:  '22px', rot:  '14deg', delay: '0.9s' },
  { dx: '-16px', rot: '-10deg', delay: '1.8s' },
  { dx:  '36px', rot:  '22deg', delay: '2.7s' },
];

const CSS = `
@keyframes seed-in {
  0%,100% { opacity:0 }
  5%      { opacity:0.7 }
  43%     { opacity:0.7 }
  62%     { opacity:0 }
}
@keyframes seed-fly {
  0%,42%   { opacity:0; transform:translate(0,0) rotate(0deg) }
  45%      { opacity:0.65; transform:translate(0,-4px) rotate(3deg) }
  73%      { opacity:0; transform:translate(var(--dx),-44vh) rotate(var(--rot)) }
  75%,100% { opacity:0; transform:translate(0,0) rotate(0deg) }
}
`;

export default function BreathePage() {
  const router = useRouter();
  const [idx,  setIdx]  = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const iv = setInterval(() => {
      setShow(false);
      setTimeout(() => { setIdx(i => (i + 1) % WORDS.length); setShow(true); }, 1000);
    }, 7000);
    return () => clearInterval(iv);
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <main style={{ position:'fixed', inset:0, background:'#09090f', overflow:'hidden' }}>

        {/* "just breathe" */}
        <p style={{ position:'absolute', top:28, left:0, right:0, margin:0, textAlign:'center', fontSize:11, textTransform:'uppercase', letterSpacing:'0.15em', color:'rgba(255,255,255,0.18)' }}>
          just breathe
        </p>

        {/* Dandelion — stem base sits near 60% of screen height */}
        <svg viewBox="0 0 200 380" width="200" height="380"
          style={{ position:'absolute', left:'50%', top:'8%', transform:'translateX(-50%)', overflow:'visible' }}>
          {/* Stem */}
          <line x1="100" y1="380" x2="100" y2="90"
            stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" strokeLinecap="round" />
          {/* Centre node */}
          <circle cx="100" cy="90" r="2" fill="rgba(255,255,255,0.2)" />
          {/* 12 seeds — each fades in/out with a staggered delay */}
          {Array.from({ length: 12 }, (_, i) => {
            const a  = (i * 30 - 90) * (Math.PI / 180);
            const x2 = 100 + Math.cos(a) * 44;
            const y2 =  90 + Math.sin(a) * 44;
            return (
              <g key={i} style={{ animation:`seed-in 12s ${(i * 0.27).toFixed(2)}s infinite`, opacity:0 }}>
                <line x1="100" y1="90" x2={x2} y2={y2}
                  stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
                <circle cx={x2} cy={y2} r="3" fill="rgba(255,255,255,0.7)" />
              </g>
            );
          })}
        </svg>

        {/* 4 floating seeds launching from seed-head position on exhale */}
        {FLOATERS.map(({ dx, rot, delay }, i) => (
          <div key={i} style={{
            position:'absolute',
            left:'calc(50% - 3px)',
            top:'calc(8% + 90px)',
            width:6, height:6, borderRadius:'50%',
            background:'rgba(255,255,255,0.6)',
            '--dx': dx, '--rot': rot,
            animation:`seed-fly 12s ${delay} infinite`,
            opacity:0,
          } as React.CSSProperties} />
        ))}

        {/* Breathing word — independent 7-second rotation */}
        <p style={{
          position:'absolute', left:0, right:0, top:'73%', margin:0,
          textAlign:'center', fontSize:17, fontStyle:'italic', fontFamily:'Georgia, serif',
          color:'white', opacity: show ? 0.4 : 0, transition:'opacity 1s ease',
        }}>
          {WORDS[idx]}
        </p>

        {/* Back */}
        <button onClick={() => router.push('/feed')} style={{
          position:'absolute', bottom:36, left:0, right:0,
          background:'none', border:'none', cursor:'pointer',
          textAlign:'center', fontSize:14, color:'rgba(255,255,255,0.28)',
        }}>
          ← back
        </button>

      </main>
    </>
  );
}
