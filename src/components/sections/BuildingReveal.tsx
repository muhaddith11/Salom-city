'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

/**
 * BuildingReveal — scroll bilan boshqariladigan HAQIQIY qurilish montaji.
 *
 * Foydalanuvchining bino rasmi (building.jpg) va uni reference qilib Higgsfield
 * yaratgan 3 qurilish bosqichi (poydevor, karkas, pardozlash) scroll qilganda
 * bir-biriga cross-fade bo'lib o'tadi:
 *   Poydevor → Karkas → Pardozlash → Tayyor
 * Scroll tepaga → teskari. Fotorealistik, sizning binongiz.
 */

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);

const STAGES = [
  { img: '/assets/building-s1.jpg', key: 'st1' }, // Poydevor
  { img: '/assets/building-s2.jpg', key: 'st2' }, // Karkas
  { img: '/assets/building-s3.jpg', key: 'st3' }, // Pardozlash
  { img: '/assets/building.jpg', key: 'st4' }, // Tayyor
] as const;

const LAST = STAGES.length - 1;

export function BuildingReveal() {
  const t = useTranslations('construction');
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const track = rect.height - window.innerHeight;
      const scrolled = clamp(-rect.top, 0, track);
      setProgress(track > 0 ? scrolled / track : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const p = progress;
  const sp = p * LAST; // 0..LAST — uzluksiz bosqich pozitsiyasi
  // Butun stack sekin "o'tiradi"
  const zoom = 1.06 - p * 0.06;

  return (
    <section
      ref={sectionRef}
      aria-label={t('aria')}
      style={{ position: 'relative', height: '360vh', background: '#0b1220' }}
    >
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        {/* Cross-fade qatlamlari */}
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
          {STAGES.map((s, i) => {
            const opacity = clamp(1 - Math.abs(sp - i), 0, 1);
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.img}
                src={s.img}
                alt={i === LAST ? t('image_alt') : ''}
                aria-hidden={i !== LAST}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center center',
                  opacity,
                  willChange: 'opacity',
                }}
              />
            );
          })}
        </div>

        {/* Matn uchun gradient */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(6,12,20,0.42) 0%, transparent 24%, transparent 60%, rgba(6,12,20,0.66) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Overlay UI */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {/* Sarlavha */}
          <div style={{ position: 'absolute', top: 'clamp(84px, 12vh, 130px)', left: 0, right: 0, textAlign: 'center', padding: '0 20px' }}>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, letterSpacing: '0.32em', textTransform: 'uppercase', fontWeight: 700, margin: 0, textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
              {t('eyebrow')}
            </p>
            <h2 style={{ fontFamily: "'Instrument Serif', Georgia, serif", fontSize: 'clamp(28px, 5vw, 60px)', fontWeight: 400, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.05, margin: '10px 0 0', textShadow: '0 4px 26px rgba(0,0,0,0.6)' }}>
              {t('headline')}{' '}
              <em style={{ fontStyle: 'normal', color: '#7ff0c0' }}>{t('headline_accent')}</em>
            </h2>
          </div>

          {/* Scroll hint */}
          <div style={{ position: 'absolute', top: '52%', left: '50%', transform: 'translateX(-50%)', textAlign: 'center', opacity: Math.max(1 - p * 6, 0), transition: 'opacity 0.2s' }}>
            <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', textShadow: '0 2px 10px rgba(0,0,0,0.7)' }}>
              {t('scroll_hint')}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
