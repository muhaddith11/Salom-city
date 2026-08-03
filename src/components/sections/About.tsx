'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

const stats = [
  { value: '2022', label: 'Yildan beri bozorda' },
  { value: '13+', label: 'Muvaffaqiyatli loyiha' },
  { value: '45k+', label: 'm² qurilgan maydon' },
  { value: '95%', label: 'Mijozlar mamnuniyati' },
];

const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Qulay joylashuv',
    desc: 'Transport yo\'llari yaqinida, markaziy joylashuv',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: '24/7 Xavfsizlik',
    desc: 'Zamonaviy qo\'riqlash tizimlari va kameralar',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="9,22 9,12 15,12 15,22" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Yashil hududlar',
    desc: 'Bog\'lar, bolalar maydonchalari va dam olish zonalari',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Energiya tejamkor',
    desc: 'Zamonaviy materiallar va texnologiyalar',
  },
];

export function About() {
  const t = useTranslations('about');
  const { ref: statsRef, inView: statsInView } = useInView(0.2);
  const { ref: contentRef, inView: contentInView } = useInView(0.1);

  return (
    <section id="about" className="scroll-mt-20">

      {/* Stats bar */}
      <div
        ref={statsRef as React.RefObject<HTMLDivElement>}
        style={{
          background: 'linear-gradient(135deg, #0a1610 0%, #0c1f18 50%, #065f46 100%)',
          padding: '56px 0',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute', inset: 0,
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(6,95,70,0.3) 0%, transparent 60%), radial-gradient(circle at 80% 50%, rgba(4,120,87,0.2) 0%, transparent 60%)`,
            pointerEvents: 'none',
          }}
        />
        <div className="max-w-7xl mx-auto px-5 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className="text-center lg:text-left lg:border-r border-white/8 last:border-0 lg:pr-8"
                style={{
                  opacity: statsInView ? 1 : 0,
                  transform: statsInView ? 'translateY(0)' : 'translateY(20px)',
                  transition: `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`,
                }}
              >
                <div className="text-4xl lg:text-5xl font-bold text-[var(--color-brand-400)] tracking-tight">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-white/45 leading-snug">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div
        ref={contentRef as React.RefObject<HTMLDivElement>}
        style={{
          background: 'linear-gradient(160deg, #f7faf8 0%, #eef5f1 40%, #f0fdf4 100%)',
          padding: '80px 0',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div
            className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
            style={{
              opacity: contentInView ? 1 : 0,
              transform: contentInView ? 'translateY(0)' : 'translateY(28px)',
              transition: 'opacity 0.7s ease, transform 0.7s ease',
            }}
          >

            {/* Left — text */}
            <div>
              <p className="text-[var(--color-brand-700)] text-xs uppercase tracking-[0.3em] font-semibold mb-4">
                {t('eyebrow')}
              </p>
              <h2 className="text-[var(--color-ink-900)] text-3xl lg:text-[44px] font-bold leading-[1.1] tracking-tight">
                {t('headline')}{' '}
                <span className="text-[var(--color-brand-700)]">{t('headline_accent')}</span>
              </h2>
              <p className="mt-5 text-[var(--color-ink-600)] text-base lg:text-[17px] leading-relaxed">
                {t('subtitle')}
              </p>

              <div className="mt-10 grid sm:grid-cols-2 gap-4">
                {features.map((f) => (
                  <div key={f.title} className="flex gap-4 p-4 rounded-xl bg-[var(--color-ink-100)] hover:bg-[var(--color-brand-50)] transition-colors group">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[var(--color-brand-100)] text-[var(--color-brand-700)] flex items-center justify-center group-hover:bg-[var(--color-brand-700)] group-hover:text-white transition-colors">
                      {f.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-[var(--color-ink-900)] text-sm">{f.title}</div>
                      <div className="mt-0.5 text-xs text-[var(--color-ink-500)] leading-relaxed">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — building image */}
            <div className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--color-brand-950)] relative">
                <Image
                  src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=700&q=80"
                  alt="Salom City binolari"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                {/* Overlay pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-brand-950)]/80 via-transparent to-[var(--color-brand-950)]/40" />

                {/* Floating badge */}
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4 flex items-center gap-4">
                    <Image
                      src="/assets/logo.png"
                      alt="Salom City Development"
                      width={120}
                      height={32}
                      className="h-8 w-auto flex-shrink-0"
                    />
                    <div className="text-white/50 text-xs leading-tight">
                      Farg&apos;ona vodiysi<br />O&apos;zbekiston
                    </div>
                  </div>
                </div>
              </div>

              {/* Accent box */}
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-2xl bg-[var(--color-brand-700)]/15 -z-10" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 rounded-2xl bg-[var(--color-brand-700)]/8 -z-10" />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
