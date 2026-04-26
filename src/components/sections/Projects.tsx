'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { useEffect, useRef, useState } from 'react';

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

interface ProjectData {
  slug: string;
  title: string;
  phase: string;
  type: string;
  address: string;
  delivery: string;
  image: string;
  status: 'active' | 'coming-soon' | 'completed';
  mapUrl: string;
}

const projects: ProjectData[] = [
  {
    slug: 'salom-city-quqon-sadosi',
    title: "Salom City — Qo'qon sadosi",
    phase: 'I Bosqich',
    type: 'Premium',
    address: "Qo'qon shahri, Farg'ona viloyati",
    delivery: '2026',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    status: 'active',
    mapUrl: 'https://maps.app.goo.gl/pgLt4MBjRTDFqBQG8',
  },
  {
    slug: 'salom-city-mavarounnahr',
    title: 'Salom City — Mavarounnahr',
    phase: 'II Bosqich',
    type: 'Biznes',
    address: "Qo'qon shahri, Farg'ona viloyati",
    delivery: '2026',
    image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80',
    status: 'active',
    mapUrl: 'https://maps.app.goo.gl/bhvra3SkP24CLtMz5',
  },
  {
    slug: 'salom-city-yaypan',
    title: 'Salom City — Yaypan',
    phase: 'III Bosqich',
    type: 'Komfort',
    address: "Yaypan shahri, Farg'ona viloyati",
    delivery: 'Noaniq',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80',
    status: 'coming-soon',
    mapUrl: 'https://maps.app.goo.gl/pRMqzgSBat8sgACU8',
  },
];

const statusConfig = {
  active: { label: 'Sotuvda', cls: 'bg-[var(--color-brand-600)]/90 text-white' },
  'coming-soon': { label: 'Tez kunda', cls: 'bg-amber-500/90 text-white' },
  completed: { label: 'Tugallangan', cls: 'bg-[var(--color-ink-700)]/80 text-white' },
};

export function Projects() {
  const t = useTranslations('projects');
  const { ref: sectionRef, inView } = useInView();

  return (
    <section
      id="projects"
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="py-20 lg:py-28 scroll-mt-20"
      style={{
        background: 'linear-gradient(180deg, #ffffff 0%, #f7faf8 50%, #ffffff 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8">

        {/* Header */}
        <div
          className="flex items-end justify-between mb-10 lg:mb-14"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity 0.6s ease, transform 0.6s ease',
          }}
        >
          <div>
            <p className="text-[var(--color-brand-700)] text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              {t('eyebrow')}
            </p>
            <h2 className="text-[var(--color-ink-900)] text-3xl lg:text-[44px] font-bold leading-tight tracking-tight uppercase">
              {t('headline')}{' '}
              <span className="text-[var(--color-brand-700)]">{t('headline_accent')}</span>{' '}
              {t('headline_end')}
            </h2>
          </div>
          <Link
            href="/flats"
            className="hidden lg:inline-flex items-center gap-2 text-[var(--color-brand-700)] font-semibold text-sm hover:gap-3 transition-all"
          >
            Hammasini ko&apos;rish
            <span className="w-8 h-8 rounded-full bg-[var(--color-brand-700)] text-white flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </Link>
        </div>

        {/* Grid — 3 projects */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p, i) => {
            const s = statusConfig[p.status];
            return (
              <article
                key={p.slug}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[var(--color-ink-200)] hover:border-[var(--color-brand-300)] hover:shadow-xl hover:shadow-[var(--color-brand-900)]/8 transition-all duration-500"
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? 'translateY(0)' : 'translateY(32px)',
                  transition: `opacity 0.6s ease ${i * 0.12}s, transform 0.6s ease ${i * 0.12}s, border-color 0.3s, box-shadow 0.3s`,
                }}
              >
                {/* Image */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-ink-100)]">
                  <Image
                    src={p.image}
                    alt={p.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <span className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${s.cls}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
                    {s.label}
                  </span>
                </div>

                {/* Card body */}
                <div className="flex flex-col flex-1 p-5 lg:p-6">
                  <span className="text-[11px] text-[var(--color-brand-700)] uppercase tracking-[0.18em] font-semibold">
                    {p.phase}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-[var(--color-ink-900)] tracking-tight group-hover:text-[var(--color-brand-800)] transition-colors">
                    {p.title}
                  </h3>

                  <div className="mt-4 space-y-2 flex-1">
                    <Row label="Toifa" value={p.type} />
                    <Row label="Manzil" value={p.address} />
                    <Row label="Topshirish" value={p.delivery} accent />
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--color-ink-100)] flex items-center gap-4">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="text-sm font-semibold text-[var(--color-brand-700)] flex items-center gap-2 hover:gap-3 transition-all"
                    >
                      Loyiha haqida
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </Link>
                    <a
                      href={p.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[var(--color-ink-400)] hover:text-[var(--color-brand-700)] flex items-center gap-1 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1118 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      Xarita
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile "see all" */}
        <div className="lg:hidden mt-8 text-center">
          <Link
            href="/flats"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-brand-700)] text-white rounded-lg font-semibold text-sm"
          >
            Hammasini ko&apos;rish
          </Link>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <span className="text-[11px] text-[var(--color-ink-400)] uppercase tracking-wider">{label}: </span>
      <span className={`text-sm font-semibold ${accent ? 'text-[var(--color-brand-700)]' : 'text-[var(--color-ink-800)]'}`}>
        {value}
      </span>
    </div>
  );
}
