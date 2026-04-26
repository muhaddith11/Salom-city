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
    image: '/assets/project-1.jpg',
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
    image: '/assets/project-2.jpg',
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
    image: '/assets/project-3.jpg',
    status: 'coming-soon',
    mapUrl: 'https://maps.app.goo.gl/pRMqzgSBat8sgACU8',
  },
];

const statusConfig = {
  active: { label: 'Sotuvda', bg: 'rgba(6,95,70,0.85)', fg: '#fff' },
  'coming-soon': { label: 'Tez kunda', bg: 'rgba(180,83,9,0.85)', fg: '#fff' },
  completed: { label: 'Tugallangan', bg: 'rgba(30,30,30,0.75)', fg: '#fff' },
};

export function Projects() {
  const t = useTranslations('projects');
  const { ref: sectionRef, inView } = useInView();

  return (
    <section
      id="projects"
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="py-20 lg:py-28 scroll-mt-20 bg-marble"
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
            <p style={{
              color: 'var(--color-brand-700)',
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.3em',
              fontWeight: 700,
              marginBottom: 12,
            }}>
              {t('eyebrow')}
            </p>
            <h2 style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(28px, 4vw, 48px)',
              color: 'var(--color-ink-900)',
              letterSpacing: '-0.025em',
              lineHeight: 1.05,
              fontWeight: 400,
              margin: 0,
            }}>
              {t('headline')}{' '}
              <em style={{ fontStyle: 'normal', color: 'var(--color-brand-800)' }}>
                {t('headline_accent')}
              </em>{' '}
              {t('headline_end')}
            </h2>
          </div>
          <Link
            href="/flats"
            style={{
              display: 'none',
              alignItems: 'center',
              gap: 8,
              color: 'var(--color-brand-700)',
              fontWeight: 600,
              fontSize: 14,
              textDecoration: 'none',
            }}
            className="lg:!inline-flex hover:gap-3 transition-all"
          >
            Hammasini ko&apos;rish
            <span style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--color-brand-700)',
              color: '#fff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </Link>
        </div>

        {/* Grid — 3 projects */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {projects.map((p, i) => {
            const s = statusConfig[p.status];
            return (
              <article
                key={p.slug}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#fff',
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '1px solid rgba(6,95,70,0.08)',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  transition: 'transform 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease',
                  opacity: inView ? 1 : 0,
                  transform: inView ? 'translateY(0)' : 'translateY(32px)',
                }}
                className="project-card"
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 20px 40px -8px rgba(6,95,70,0.18)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(6,95,70,0.22)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(6,95,70,0.08)';
                }}
              >
                {/* Entire card is a link — navigate to project page */}
                <Link
                  href={`/projects/${p.slug}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    textDecoration: 'none',
                    color: 'inherit',
                    opacity: inView ? 1 : 0,
                    transition: `opacity 0.6s ease ${i * 0.12}s`,
                  }}
                >
                  {/* Image */}
                  <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden', background: '#e8e6e0' }}>
                    <Image
                      src={p.image}
                      alt={p.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      style={{ objectFit: 'cover', transition: 'transform 0.7s ease' }}
                      className="project-card-img"
                    />
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 50%)',
                    }} />
                    {/* Status badge */}
                    <span style={{
                      position: 'absolute', top: 16, left: 16,
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '5px 12px',
                      borderRadius: 100,
                      fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.08em',
                      background: s.bg, color: s.fg,
                    }}>
                      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                      {s.label}
                    </span>
                    {/* Phase */}
                    <span style={{
                      position: 'absolute', bottom: 16, right: 16,
                      fontSize: 10, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '0.2em',
                      color: 'rgba(255,255,255,0.7)',
                    }}>
                      {p.phase}
                    </span>
                  </div>

                  {/* Card body */}
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '20px 22px 18px' }}>
                    <h3 style={{
                      fontFamily: "'Instrument Serif', Georgia, serif",
                      fontSize: 22,
                      fontWeight: 400,
                      color: 'var(--color-ink-900)',
                      letterSpacing: '-0.02em',
                      margin: '0 0 14px',
                      lineHeight: 1.15,
                    }}>
                      {p.title}
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                      <Row label="Toifa" value={p.type} />
                      <Row label="Manzil" value={p.address} />
                      <Row label="Topshirish" value={p.delivery} accent />
                    </div>

                    {/* Bottom action */}
                    <div style={{
                      marginTop: 18, paddingTop: 16,
                      borderTop: '1px solid rgba(6,95,70,0.08)',
                      display: 'flex', alignItems: 'center', gap: 6,
                      color: 'var(--color-brand-700)',
                      fontSize: 13, fontWeight: 600,
                    }}>
                      Loyiha haqida batafsil
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                </Link>

                {/* Map link — outside the main Link to avoid nesting */}
                <a
                  href={p.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '10px 22px',
                    borderTop: '1px solid rgba(6,95,70,0.06)',
                    fontSize: 11, color: 'var(--color-ink-400)',
                    textDecoration: 'none', fontWeight: 500,
                    transition: 'color 0.15s ease',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-brand-700)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-ink-400)')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1118 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Xaritada ko&apos;rish
                </a>
              </article>
            );
          })}
        </div>

        {/* Mobile "see all" */}
        <div className="lg:hidden" style={{ marginTop: 32, textAlign: 'center' }}>
          <Link
            href="/flats"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '14px 28px',
              background: 'var(--color-brand-700)',
              color: '#fff',
              borderRadius: 12, fontWeight: 600, fontSize: 14,
              textDecoration: 'none',
            }}
          >
            Hammasini ko&apos;rish
          </Link>
        </div>
      </div>

      <style>{`
        .project-card:hover .project-card-img {
          transform: scale(1.06);
        }
        @media (min-width: 1024px) {
          .lg\\:!inline-flex { display: inline-flex !important; }
        }
      `}</style>
    </section>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <span style={{ fontSize: 10, color: 'var(--color-ink-400)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>{label}: </span>
      <span style={{ fontSize: 13, fontWeight: 600, color: accent ? 'var(--color-brand-700)' : 'var(--color-ink-800)' }}>
        {value}
      </span>
    </div>
  );
}
