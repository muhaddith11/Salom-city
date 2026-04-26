'use client';

import { useEffect, useState } from 'react';

type Phase = 'enter' | 'hold' | 'exit' | 'done';

export function LoadingScreen() {
  const [phase, setPhase] = useState<Phase>('enter');

  useEffect(() => {
    // Already seen in this session — skip
    if (sessionStorage.getItem('sc-loaded')) {
      setPhase('done');
      return;
    }
    const t1 = setTimeout(() => setPhase('hold'), 80);
    const t2 = setTimeout(() => setPhase('exit'), 2200);
    const t3 = setTimeout(() => {
      setPhase('done');
      sessionStorage.setItem('sc-loaded', '1');
    }, 2900);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (phase === 'done') return null;

  const isEnter = phase === 'enter';
  const isExit = phase === 'exit';

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #071510 0%, #0d2218 45%, #071812 100%)',
        transform: isExit ? 'translateY(-100%)' : 'translateY(0)',
        opacity: isExit ? 0 : 1,
        transition: isExit
          ? 'transform 0.75s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.5s ease 0.2s'
          : 'none',
        pointerEvents: isExit ? 'none' : 'all',
      }}
    >
      {/* Radial glow blob */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: isEnter ? '0px' : '700px',
        height: isEnter ? '0px' : '700px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.13) 0%, rgba(6,95,70,0.06) 50%, transparent 75%)',
        transition: 'width 2s ease, height 2s ease',
        pointerEvents: 'none',
      }} />

      {/* Rotating ring */}
      <div style={{
        position: 'absolute',
        width: 160, height: 160,
        borderRadius: '50%',
        border: '1px solid rgba(16,185,129,0.15)',
        opacity: isEnter ? 0 : 1,
        transition: 'opacity 0.6s ease 0.3s',
        animation: 'ls-spin 8s linear infinite',
      }}>
        <div style={{
          position: 'absolute', top: -3, left: '50%',
          transform: 'translateX(-50%)',
          width: 6, height: 6,
          borderRadius: '50%',
          background: '#10b981',
          boxShadow: '0 0 8px 2px rgba(16,185,129,0.6)',
        }} />
      </div>

      {/* Second ring */}
      <div style={{
        position: 'absolute',
        width: 220, height: 220,
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,0.04)',
        opacity: isEnter ? 0 : 1,
        transition: 'opacity 0.6s ease 0.5s',
        animation: 'ls-spin-rev 12s linear infinite',
      }}>
        <div style={{
          position: 'absolute', bottom: -2, right: '30%',
          width: 4, height: 4,
          borderRadius: '50%',
          background: 'rgba(201,168,76,0.8)',
        }} />
      </div>

      {/* Logo */}
      <div style={{
        position: 'relative', zIndex: 2,
        opacity: isEnter ? 0 : 1,
        transform: isEnter ? 'scale(0.7)' : 'scale(1)',
        transition: 'opacity 0.5s ease 0.1s, transform 0.7s cubic-bezier(0.16,1,0.3,1) 0.1s',
        marginBottom: 28,
      }}>
        {/* Glow behind logo */}
        <div style={{
          position: 'absolute', inset: -20,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.25) 0%, transparent 70%)',
          filter: 'blur(8px)',
        }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/logo.png"
          alt="Salom City"
          style={{
            width: 64, height: 64,
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            position: 'relative',
            zIndex: 1,
          }}
        />
      </div>

      {/* "SALOM CITY" — word reveal */}
      <div style={{
        position: 'relative', zIndex: 2,
        display: 'flex',
        gap: 12,
        overflow: 'hidden',
      }}>
        {['SALOM', 'CITY'].map((word, wi) => (
          <div key={word} style={{ overflow: 'hidden' }}>
            <div style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(36px, 6vw, 54px)',
              fontWeight: 400,
              letterSpacing: '-0.02em',
              color: wi === 0 ? '#ffffff' : '#10b981',
              transform: isEnter ? 'translateY(110%)' : 'translateY(0)',
              transition: `transform 0.7s cubic-bezier(0.16,1,0.3,1) ${0.25 + wi * 0.12}s`,
            }}>
              {word}
            </div>
          </div>
        ))}
      </div>

      {/* DEVELOPMENT */}
      <div style={{
        overflow: 'hidden',
        position: 'relative', zIndex: 2,
        marginTop: 6,
      }}>
        <div style={{
          fontFamily: "'DM Sans', system-ui, sans-serif",
          fontSize: 11,
          letterSpacing: '4px',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.35)',
          transform: isEnter ? 'translateY(100%)' : 'translateY(0)',
          transition: 'transform 0.6s ease 0.5s',
        }}>
          DEVELOPMENT
        </div>
      </div>

      {/* Bottom progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: 2,
        background: 'rgba(255,255,255,0.05)',
      }}>
        <div style={{
          height: '100%',
          background: 'linear-gradient(90deg, #065f46, #10b981, #c9a84c)',
          width: isEnter ? '0%' : '100%',
          transition: isEnter ? 'none' : 'width 2s cubic-bezier(0.4, 0, 0.2, 1) 0.1s',
        }} />
      </div>

      {/* Corner decorative dots */}
      {[
        { top: 24, left: 24 },
        { top: 24, right: 24 },
        { bottom: 24, left: 24 },
        { bottom: 24, right: 24 },
      ].map((pos, i) => (
        <div key={i} style={{
          position: 'absolute',
          ...pos,
          width: 4, height: 4,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.12)',
          opacity: isEnter ? 0 : 1,
          transition: `opacity 0.5s ease ${0.4 + i * 0.08}s`,
        }} />
      ))}

      <style>{`
        @keyframes ls-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ls-spin-rev {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
      `}</style>
    </div>
  );
}
