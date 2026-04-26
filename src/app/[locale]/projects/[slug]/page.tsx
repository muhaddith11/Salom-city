import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Link } from '@/lib/i18n/navigation';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/sections/Footer';
import { BackToTop } from '@/components/ui/BackToTop';

/**
 * Loyiha tafsilotlari sahifasi.
 * Hozirgacha statik ma'lumotlar ro'yxatidan oladi.
 * Kelajakda DB'ga ko'chirilishi mumkin (Project model).
 */

interface Project {
  slug: string;
  title: string;
  phase: string;
  status: 'active' | 'coming-soon' | 'completed';
  heroImage: string;
  gallery: string[];
  description: string[];
  location: string;
  startYear: number;
  completionYear?: number;
  features: string[];
  stats: Array<{ label: string; value: string }>;
}

const projectsData: Record<string, Project> = {
  'salom-city-quqon-sadosi': {
    slug: 'salom-city-quqon-sadosi',
    title: 'Salom City \u2014 Qo\u2018qon sadosi',
    phase: 'I bosqich',
    status: 'completed',
    heroImage: '/assets/project-1.jpg',
    gallery: ['/assets/project-1.jpg'],
    description: [
      'Loyihaning birinchi bosqichi \u2014 savdo rastalari bilan uyg\u2018un premium turar-joy majmuasi.',
      'Mijozlarga qulay va zamonaviy xonadonlar, shuningdek, binoning birinchi qavatlarida savdo nuqtalari taklif etiladi.',
    ],
    location: 'Qo\u2018qon shahri',
    startYear: 2018,
    completionYear: 2021,
    features: [
      'Markaziy lokatsiya',
      'Yer osti avtoturargoh',
      'Savdo rastalari',
      'Yashil hovli',
    ],
    stats: [
      { label: 'Xonadonlar', value: '120+' },
      { label: 'Qavatlar', value: '9' },
      { label: 'Maydon', value: '45k m\u00b2' },
    ],
  },
  'salom-city-mavarounnahr': {
    slug: 'salom-city-mavarounnahr',
    title: 'Salom City \u2014 Mavarounnahr',
    phase: 'II bosqich',
    status: 'active',
    heroImage: '/assets/project-2.jpg',
    gallery: ['/assets/project-2.jpg'],
    description: [
      'Ikkinchi bosqich \u2014 yopiq hovli va bolalar maydonchalari bilan jihozlangan oilaviy majmua.',
      'Har bir xonadon yorug\u2018lik va shamollatishning eng yaxshi standartlari asosida loyihalashtirilgan.',
    ],
    location: 'Qo\u2018qon shahri',
    startYear: 2021,
    features: [
      'Yopiq hovli',
      'Bolalar maydonchalari',
      '24/7 qo\u2018riqlash',
      'Sport maydonchasi',
      'Yer osti avtoturargoh',
    ],
    stats: [
      { label: 'Xonadonlar', value: '240+' },
      { label: 'Qavatlar', value: '12' },
      { label: 'Maydon', value: '80k m\u00b2' },
    ],
  },
  'salom-city-yaypan': {
    slug: 'salom-city-yaypan',
    title: 'Salom City \u2014 Yaypan',
    phase: 'III bosqich',
    status: 'coming-soon',
    heroImage: '/assets/project-3.jpg',
    gallery: ['/assets/project-3.jpg'],
    description: [
      'Uchinchi bosqich \u2014 ko\u2018ngilochar va tijorat markazi bilan uyg\u2018unlashgan majmua.',
      'Loyiha 2026-yilda boshlanishi rejalashtirilgan.',
    ],
    location: 'Yaypan tumani',
    startYear: 2026,
    features: [
      'Tijorat markazi',
      'Ko\u2018ngilochar zona',
      'Yashil park',
      'Coworking maydonlari',
    ],
    stats: [
      { label: 'Xonadonlar', value: '300+' },
      { label: 'Qavatlar', value: '16' },
      { label: 'Maydon', value: '100k m\u00b2' },
    ],
  },
  mavarounnahr: {
    slug: 'mavarounnahr',
    title: 'Salom City \u2014 Mavarounnahr 2.0',
    phase: 'IV bosqich',
    status: 'active',
    heroImage: '/assets/mavarounnahr2.jpg',
    gallery: ['/assets/mavarounnahr2.jpg'],
    description: [
      'Mavarounnahr loyihasining rivojlantirilgan versiyasi \u2014 eng zamonaviy texnologiyalar va aqlli uy tizimlari bilan.',
      'Har bir xonadon panoramali derazalar, issiq pol tizimi va markazlashgan konditsioner bilan jihozlangan.',
    ],
    location: 'Qo\u2018qon shahri',
    startYear: 2024,
    features: [
      'Aqlli uy tizimi',
      'Panoramali derazalar',
      'Issiq pol',
      'Markazlashgan konditsioner',
      'Akustik izolyatsiya',
      'Yer osti avtoturargoh',
    ],
    stats: [
      { label: 'Xonadonlar', value: '180+' },
      { label: 'Qavatlar', value: '14' },
      { label: 'Maydon', value: '65k m\u00b2' },
    ],
  },
};

const statusLabels = {
  active: { text: 'Qurilmoqda', bg: 'bg-[var(--color-brand-800)]', fg: 'text-[var(--color-ink-50)]' },
  'coming-soon': { text: 'Tez orada', bg: 'bg-amber-100', fg: 'text-amber-900' },
  completed: { text: 'Tayyor', bg: 'bg-[var(--color-brand-100)]', fg: 'text-[var(--color-brand-900)]' },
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

  const status = statusLabels[project.status];

  return (
    <>
      <Navbar />
      <main id="top">
        {/* Hero */}
        <header className="relative min-h-[70vh] flex items-end overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <Image
              src={project.heroImage}
              alt={project.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink-900)] via-[var(--color-ink-900)]/60 to-[var(--color-ink-900)]/20" />
          </div>

          <div className="relative max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-24 w-full">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 text-[var(--color-ink-300)] hover:text-[var(--color-ink-50)] transition-colors text-sm mb-8"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('back')}
            </Link>

            <div className="flex items-center gap-3 mb-5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${status.bg} ${status.fg}`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {status.text}
              </span>
              <span className="text-[var(--color-ink-300)] text-sm uppercase tracking-wider">
                {project.phase}
              </span>
            </div>

            <h1 className="font-display text-5xl lg:text-7xl text-[var(--color-ink-50)] tracking-[-0.02em] text-balance max-w-4xl">
              {project.title}
            </h1>
          </div>
        </header>

        {/* Stats strip */}
        <section className="bg-[var(--color-ink-900)] text-[var(--color-ink-50)]">
          <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="text-xs text-[var(--color-ink-400)] uppercase tracking-wider mb-2">
                  {t('location')}
                </div>
                <div className="font-display text-2xl lg:text-3xl tracking-[-0.01em]">
                  {project.location}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--color-ink-400)] uppercase tracking-wider mb-2">
                  {t('started')}
                </div>
                <div className="font-display text-2xl lg:text-3xl tracking-[-0.01em]">
                  {project.startYear}
                </div>
              </div>
              {project.stats.slice(0, 2).map((s) => (
                <div key={s.label}>
                  <div className="text-xs text-[var(--color-ink-400)] uppercase tracking-wider mb-2">
                    {s.label}
                  </div>
                  <div className="font-display text-2xl lg:text-3xl tracking-[-0.01em] tabular-nums">
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Description */}
        <section className="py-20 lg:py-28">
          <div className="max-w-4xl mx-auto px-5 lg:px-8">
            <div className="prose prose-lg max-w-none">
              {project.description.map((p, i) => (
                <p
                  key={i}
                  className="text-[var(--color-ink-700)] text-lg lg:text-xl leading-relaxed mb-6 text-pretty"
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="bg-[var(--color-ink-100)] py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-5 lg:px-8">
            <h2 className="font-display text-3xl lg:text-5xl text-[var(--color-ink-900)] tracking-[-0.02em] mb-12 text-balance">
              {t('features_title')}{' '}
              <em className="not-italic text-[var(--color-brand-800)]">
                {t('features_accent')}
              </em>
            </h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.features.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-4 p-5 bg-[var(--color-ink-50)] rounded-xl border border-[var(--color-brand-800)]/8"
                >
                  <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-[var(--color-brand-50)] text-[var(--color-brand-800)] inline-flex items-center justify-center">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-[var(--color-ink-800)] font-medium">
                    {f}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 lg:py-28">
          <div className="max-w-4xl mx-auto px-5 lg:px-8 text-center">
            <h2 className="font-display text-4xl lg:text-6xl text-[var(--color-ink-900)] tracking-[-0.02em] text-balance">
              {t('cta_title')}{' '}
              <em className="not-italic text-[var(--color-brand-800)]">
                {t('cta_accent')}
              </em>
            </h2>
            <p className="mt-6 text-[var(--color-ink-600)] text-lg max-w-xl mx-auto">
              {t('cta_subtitle')}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link
                href="/#flats"
                className="inline-flex items-center gap-2 px-7 py-4 bg-[var(--color-ink-900)] text-[var(--color-ink-50)] rounded-xl font-semibold text-[15px] hover:bg-[var(--color-brand-800)] transition-all hover:-translate-y-0.5"
              >
                {t('cta_flats')}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <a
                href="tel:+998915057774"
                className="inline-flex items-center gap-2 px-7 py-4 text-[var(--color-ink-900)] border border-[var(--color-brand-800)]/20 rounded-xl font-medium text-[15px] hover:bg-[var(--color-brand-50)] transition-colors"
              >
                +998 91 505 77 74
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
