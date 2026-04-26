'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1400&q=85',
    badge: 'I Navbat',
    project: "Salom City — Qo'qon sadosi",
    status: 'active',
  },
  {
    image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1400&q=85',
    badge: 'II Navbat',
    project: 'Salom City — Mavarounnahr',
    status: 'active',
  },
  {
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1400&q=85',
    badge: 'III Navbat',
    project: 'Salom City — Yaypan',
    status: 'coming-soon',
  },
];

const statusLabel: Record<string, string> = {
  completed: 'Tugallangan',
  active: 'Sotuvda',
  'coming-soon': 'Tez kunda',
};

const statusColor: Record<string, string> = {
  completed: 'bg-[var(--color-brand-700)] text-white',
  active: 'bg-[var(--color-brand-500)] text-white',
  'coming-soon': 'bg-amber-500/90 text-white',
};

export function Hero() {
  const t = useTranslations('hero');
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];

  return (
    <header className="relative bg-[var(--color-ink-900)] min-h-[100svh] flex flex-col lg:flex-row overflow-hidden">

      {/* LEFT — text content */}
      <div className="flex flex-col justify-center px-5 lg:px-16 pt-32 pb-16 lg:py-0 w-full lg:w-[44%] lg:flex-shrink-0 z-10">

        <p className="text-[var(--color-brand-400)] text-xs lg:text-sm uppercase tracking-[0.3em] font-medium mb-6">
          {t('eyebrow')}
        </p>

        <h1 className="text-white font-bold text-[40px] sm:text-5xl lg:text-[56px] leading-[1.05] tracking-[-0.01em] uppercase">
          {t('headline')}
          <br />
          <span className="text-[var(--color-brand-400)]">{t('headline_accent')}</span>
        </h1>

        <p className="mt-6 text-white/55 text-base lg:text-[17px] leading-relaxed max-w-md">
          {t('subtitle')}
        </p>

        {/* Project name */}
        <div className="mt-8 flex items-center gap-3">
          <span className="w-8 h-px bg-[var(--color-brand-600)]" />
          <span className="text-white/40 text-sm">{slide.project}</span>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/flats"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-600)] text-white rounded-lg font-semibold text-[15px] transition-all hover:-translate-y-px"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {t('cta_primary')}
          </Link>
          <a
            href="#projects"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-white/80 border border-white/15 rounded-lg font-medium text-[15px] hover:bg-white/5 hover:border-white/25 transition-all"
          >
            {t('cta_secondary')}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>

        {/* Carousel dots */}
        <div className="mt-12 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-8 h-2 bg-[var(--color-brand-400)]'
                  : 'w-2 h-2 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* RIGHT — image */}
      <div className="relative flex-1 min-h-[50vh] lg:min-h-0">
        {/* Slide images */}
        {slides.map((s, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${s.image})` }}
            />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-ink-900)] via-[var(--color-ink-900)]/20 to-transparent lg:via-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink-900)]/60 via-transparent to-transparent" />
          </div>
        ))}

        {/* Status badge */}
        <div className="absolute top-6 left-6 z-10">
          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${statusColor[slide.status]}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
            {statusLabel[slide.status]}
          </span>
        </div>

        {/* Arrow navigation */}
        <div className="absolute bottom-6 right-6 z-10 flex gap-2">
          <button
            onClick={() => setCurrent((c) => (c - 1 + slides.length) % slides.length)}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors"
            aria-label="Oldingi"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button
            onClick={() => setCurrent((c) => (c + 1) % slides.length)}
            className="w-10 h-10 rounded-full bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-600)] text-white flex items-center justify-center transition-colors"
            aria-label="Keyingi"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
