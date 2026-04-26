import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Link } from '@/lib/i18n/navigation';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/sections/Footer';
import { BackToTop } from '@/components/ui/BackToTop';
import { ProjectHeroTitle } from '@/components/projects/ProjectHeroTitle';

interface Project {
  slug: string;
  title: string;
  phase: string;
  status: 'active' | 'coming-soon' | 'completed';
  theme: 'emerald' | 'navy' | 'amber';
  heroImage: string;
  gallery: string[];
  description: string[];
  location: string;
  startYear: number;
  completionYear?: number;
  delivery?: string;
  features: string[];
  stats: Array<{ label: string; value: string }>;
}

const projectsData: Record<string, Project> = {
  'salom-city-quqon-sadosi': {
    slug: 'salom-city-quqon-sadosi',
    title: "Salom City — Qo'qon sadosi",
    phase: 'I Bosqich',
    status: 'active',
    theme: 'emerald',
    heroImage: '/assets/project-1.jpg',
    gallery: ['/assets/project-1.jpg'],
    description: [
      "Loyihaning birinchi bosqichi — savdo rastalari bilan uyg'un premium turar-joy majmuasi.",
      "Mijozlarga qulay va zamonaviy xonadonlar, shuningdek, binoning birinchi qavatlarida savdo nuqtalari taklif etiladi.",
    ],
    location: "Qo'qon shahri",
    startYear: 2022,
    delivery: '2026',
    features: ['Markaziy lokatsiya', 'Yer osti avtoturargoh', 'Savdo rastalari', 'Yashil hovli'],
    stats: [
      { label: 'Xonadonlar', value: '120+' },
      { label: 'Qavatlar', value: '9' },
      { label: 'Maydon', value: '45k m²' },
    ],
  },
  'salom-city-mavarounnahr': {
    slug: 'salom-city-mavarounnahr',
    title: 'Salom City — Mavarounnahr',
    phase: 'II Bosqich',
    status: 'active',
    theme: 'navy',
    heroImage: '/assets/project-2.jpg',
    gallery: ['/assets/project-2.jpg'],
    description: [
      "Ikkinchi bosqich — yopiq hovli va bolalar maydonchalari bilan jihozlangan oilaviy majmua.",
      "Har bir xonadon yorug'lik va shamollatishning eng yaxshi standartlari asosida loyihalashtirilgan.",
    ],
    location: "Qo'qon shahri",
    startYear: 2023,
    delivery: '2026',
    features: ['Yopiq hovli', 'Bolalar maydonchalari', "24/7 qo'riqlash", 'Sport maydonchasi', 'Yer osti avtoturargoh'],
    stats: [
      { label: 'Xonadonlar', value: '240+' },
      { label: 'Qavatlar', value: '12' },
      { label: 'Maydon', value: '80k m²' },
    ],
  },
  'salom-city-yaypan': {
    slug: 'salom-city-yaypan',
    title: 'Salom City — Yaypan',
    phase: 'III Bosqich',
    status: 'coming-soon',
    theme: 'amber',
    heroImage: '/assets/project-3.jpg',
    gallery: ['/assets/project-3.jpg'],
    description: [
      "Uchinchi bosqich — ko'ngilochar va tijorat markazi bilan uyg'unlashgan zamonaviy majmua.",
      "Yaypan shahrida yangi hayot standarti. Loyiha yaqin orada boshlanishi rejalashtirilgan.",
    ],
    location: 'Yaypan shahri',
    startYear: 2026,
    delivery: 'Noaniq',
    features: ['Tijorat markazi', "Ko'ngilochar zona", 'Yashil park', 'Coworking maydonlari'],
    stats: [
      { label: 'Xonadonlar', value: '300+' },
      { label: 'Qavatlar', value: '16' },
      { label: 'Maydon', value: '100k m²' },
    ],
  },
  mavarounnahr: {
    slug: 'mavarounnahr',
    title: 'Salom City — Mavarounnahr 2.0',
    phase: 'IV Bosqich',
    status: 'active',
    theme: 'navy',
    heroImage: '/assets/mavarounnahr2.jpg',
    gallery: ['/assets/mavarounnahr2.jpg'],
    description: [
      "Mavarounnahr loyihasining rivojlantirilgan versiyasi — eng zamonaviy texnologiyalar va aqlli uy tizimlari bilan.",
      "Har bir xonadon panoramali derazalar, issiq pol tizimi va markazlashgan konditsioner bilan jihozlangan.",
    ],
    location: "Qo'qon shahri",
    startYear: 2024,
    features: ['Aqlli uy tizimi', 'Panoramali derazalar', 'Issiq pol', 'Markazlashgan konditsioner', 'Akustik izolyatsiya', 'Yer osti avtoturargoh'],
    stats: [
      { label: 'Xonadonlar', value: '180+' },
      { label: 'Qavatlar', value: '14' },
      { label: 'Maydon', value: '65k m²' },
    ],
  },
};

const statusConfig = {
  active: {
    text: 'Qurilmoqda',
    bg: 'rgba(6,95,70,0.85)',
    fg: '#ffffff',
  },
  'coming-soon': {
    text: 'Tez orada',
    bg: 'rgba(180,83,9,0.85)',
    fg: '#ffffff',
  },
  completed: {
    text: 'Tayyor',
    bg: 'rgba(255,255,255,0.15)',
    fg: '#ffffff',
  },
};

/* Per-theme colors used server-side for static sections */
const themeConfig = {
  emerald: {
    statsBg: '#071510',
    statsAccent: '#10b981',
    featBg: 'bg-marble',
    featAccent: '#065f46',
    featAccentLight: '#ecfdf5',
    ctaBg: '#faf8f3',
    gradient: 'linear-gradient(to top, #071510 0%, rgba(7,21,16,0.72) 45%, rgba(6,95,70,0.15) 100%)',
    divider: '#10b981',
  },
  navy: {
    statsBg: '#060e1c',
    statsAccent: '#60a5fa',
    featBg: 'bg-warm',
    featAccent: '#1d4ed8',
    featAccentLight: '#eff6ff',
    ctaBg: '#f0f4ff',
    gradient: 'linear-gradient(to top, #050d1a 0%, rgba(5,13,26,0.78) 45%, rgba(30,58,95,0.2) 100%)',
    divider: '#60a5fa',
  },
  amber: {
    statsBg: '#160c02',
    statsAccent: '#f59e0b',
    featBg: 'bg-warm',
    featAccent: '#b45309',
    featAccentLight: '#fffbeb',
    ctaBg: '#fffbf0',
    gradient: 'linear-gradient(to top, #1a0f02 0%, rgba(26,15,2,0.8) 45%, rgba(120,53,15,0.2) 100%)',
    divider: '#f59e0b',
  },
};

export function generateStaticParams() {
  return Object.keys(projectsData).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projectsData[slug];
  if (!project) return { title: 'Loyiha topilmadi' };
  return {
    title: project.title,
    description: project.description[0],
    openGraph: {
      title: project.title,
      description: project.description[0],
      images: [{ url: project.heroImage }],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const t = await getTranslations('project_detail');
  const { slug } = await params;
  const project = projectsData[slug];
  if (!project) notFound();

  const status = statusConfig[project.status];
  const tc = themeConfig[project.theme];

  return (
    <>
      <Navbar />
      <main id="top">

        {/* ── HERO ── */}
        <header
          className="relative overflow-hidden"
          style={{ minHeight: '100svh', display: 'flex', alignItems: 'flex-end' }}
        >
          {/* Background image */}
          <div className="absolute inset-0 -z-10">
            <Image
              src={project.heroImage}
              alt={project.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            {/* Per-theme gradient overlay */}
            <div style={{ position: 'absolute', inset: 0, background: tc.gradient }} />
            {/* Extra top vignette */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 30%)',
            }} />
          </div>

          {/* Floating phase label (top-right) */}
          <div style={{
            position: 'absolute', top: 100, right: 32,
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 11, fontWeight: 700,
            letterSpacing: '3px', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.2)',
            writingMode: 'vertical-rl',
            display: 'none',
          }}>
            {project.phase}
          </div>

          {/* Content */}
          <div style={{
            position: 'relative',
            maxWidth: 1280,
            margin: '0 auto',
            padding: 'clamp(80px, 12vh, 120px) clamp(20px, 4vw, 32px)',
            width: '100%',
          }}>
            {/* Back link */}
            <Link
              href="/#projects"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                color: 'rgba(255,255,255,0.5)',
                fontSize: 13, textDecoration: 'none', marginBottom: 40,
                transition: 'color 0.2s',
              }}
              className="hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('back')}
            </Link>

            {/* Animated title (client component) */}
            <ProjectHeroTitle
              title={project.title}
              phase={project.phase}
              statusText={status.text}
              statusBg={status.bg}
              statusFg={status.fg}
              theme={project.theme}
            />
          </div>

          {/* Bottom scroll indicator */}
          <div style={{
            position: 'absolute', bottom: 32, left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          }}>
            <div style={{
              width: 1, height: 48,
              background: `linear-gradient(to bottom, transparent, ${tc.divider}80, transparent)`,
              animation: 'scrollPulse 2s ease infinite',
            }} />
          </div>
        </header>

        {/* ── STATS STRIP ── */}
        <section style={{ background: tc.statsBg, color: '#fff', position: 'relative', overflow: 'hidden' }}>
          {/* Subtle glow */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(ellipse at 20% 50%, ${tc.statsAccent}12 0%, transparent 60%)`,
            pointerEvents: 'none',
          }} />
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px clamp(20px,4vw,32px)', position: 'relative' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '32px 24px' }}
              className="lg:grid-cols-4">
              <StatItem
                label={t('location')}
                value={project.location}
                accent={tc.statsAccent}
              />
              <StatItem
                label={project.delivery ? 'Topshirish' : t('started')}
                value={project.delivery ?? String(project.startYear)}
                accent={tc.statsAccent}
              />
              {project.stats.slice(0, 2).map((s) => (
                <StatItem key={s.label} label={s.label} value={s.value} accent={tc.statsAccent} />
              ))}
            </div>
          </div>
        </section>

        {/* ── DESCRIPTION ── */}
        <section className="bg-marble py-20 lg:py-28">
          <div style={{ maxWidth: 820, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)' }}>
            {/* Decorative line */}
            <div style={{ width: 48, height: 3, background: tc.divider, borderRadius: 2, marginBottom: 36 }} />
            {project.description.map((p, i) => (
              <p key={i} style={{
                color: '#374151',
                fontSize: 'clamp(16px, 2vw, 19px)',
                lineHeight: 1.75,
                marginBottom: 20,
              }}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section className={`${tc.featBg} py-20 lg:py-28`}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, marginBottom: 48 }}>
              <h2 style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontSize: 'clamp(28px, 4vw, 48px)',
                color: '#0d2218',
                letterSpacing: '-0.02em',
                margin: 0, lineHeight: 1.1,
              }}>
                {t('features_title')}{' '}
                <em style={{ fontStyle: 'normal', color: tc.featAccent }}>
                  {t('features_accent')}
                </em>
              </h2>
            </div>
            <ul style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 14, listStyle: 'none', padding: 0, margin: 0,
            }}>
              {project.features.map((f, i) => (
                <li key={f} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '18px 20px',
                  background: '#fff',
                  borderRadius: 12,
                  border: '1px solid rgba(0,0,0,0.06)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                  opacity: 0,
                  animation: `featureIn 0.5s ease ${i * 0.07}s forwards`,
                }}>
                  <span style={{
                    flexShrink: 0, width: 36, height: 36, borderRadius: 8,
                    background: tc.featAccentLight,
                    color: tc.featAccent,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span style={{ color: '#1f2937', fontWeight: 500, fontSize: 14 }}>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{ background: tc.ctaBg, padding: 'clamp(64px, 10vw, 112px) 0' }}>
          <div style={{ maxWidth: 740, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)', textAlign: 'center' }}>
            <h2 style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(32px, 5vw, 56px)',
              color: '#0d2218',
              letterSpacing: '-0.02em',
              margin: '0 0 20px',
              lineHeight: 1.1,
            }}>
              {t('cta_title')}{' '}
              <em style={{ fontStyle: 'normal', color: tc.featAccent }}>
                {t('cta_accent')}
              </em>
            </h2>
            <p style={{ color: '#6b7280', fontSize: 17, maxWidth: 480, margin: '0 auto 40px', lineHeight: 1.65 }}>
              {t('cta_subtitle')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <Link
                href="/#flats"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '14px 28px',
                  background: '#0d2218', color: '#fff',
                  borderRadius: 12, fontWeight: 600, fontSize: 15,
                  textDecoration: 'none', transition: 'background 0.2s',
                }}
                className="hover:bg-[#065f46]"
              >
                {t('cta_flats')}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <a
                href="tel:+998915057774"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '14px 28px',
                  color: '#0d2218',
                  border: '1px solid rgba(0,0,0,0.12)',
                  borderRadius: 12, fontWeight: 500, fontSize: 15,
                  textDecoration: 'none', background: 'rgba(255,255,255,0.8)',
                }}
              >
                +998 91 505 77 74
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />

      <style>{`
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) scaleY(0.8); }
          50%       { opacity: 1;   transform: translateX(-50%) scaleY(1); }
        }
        @keyframes featureIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .lg\\:grid-cols-4 {
          grid-template-columns: repeat(4, 1fr);
        }
        @media (max-width: 768px) {
          .lg\\:grid-cols-4 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </>
  );
}

function StatItem({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{
        fontFamily: "'Instrument Serif', Georgia, serif",
        fontSize: 'clamp(24px, 3vw, 36px)',
        letterSpacing: '-0.01em',
        color: '#fff',
        lineHeight: 1,
      }}>
        {value}
      </div>
      <div style={{ width: 24, height: 2, background: accent, borderRadius: 1, marginTop: 10, opacity: 0.6 }} />
    </div>
  );
}
