import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import { ProjectsMap } from '@/components/map';
import { ProjectMarker } from '@/lib/map/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'map' });
  return {
    title: `${t('headline')} ${t('headline_accent')}`,
    description: t('subtitle'),
  };
}

// Hozircha statik — keyinroq DB'dan keladi
const projects: ProjectMarker[] = [
  {
    slug: 'salom-city-quqon-sadosi',
    title: 'Salom City \u2014 Qo\u2018qon sadosi',
    phase: 'I bosqich',
    status: 'completed',
    position: { lat: 40.5283, lng: 70.9425 },
    image: '/assets/project-1.jpg',
    description: 'Savdo rastalari bilan uyg\u2018un premium turar-joy.',
    apartmentsCount: 120,
  },
  {
    slug: 'salom-city-mavarounnahr',
    title: 'Salom City \u2014 Mavarounnahr',
    phase: 'II bosqich',
    status: 'active',
    position: { lat: 40.5325, lng: 70.9476 },
    image: '/assets/project-2.jpg',
    description: 'Yopiq hovli va bolalar maydonchalari bilan.',
    apartmentsCount: 240,
    priceFrom: 42000,
  },
  {
    slug: 'salom-city-yaypan',
    title: 'Salom City \u2014 Yaypan',
    phase: 'III bosqich',
    status: 'coming-soon',
    position: { lat: 40.2845, lng: 70.9628 },
    image: '/assets/project-3.jpg',
    description: 'Ko\u2018ngilochar va tijorat markazi.',
    apartmentsCount: 300,
  },
  {
    slug: 'mavarounnahr',
    title: 'Salom City \u2014 Mavarounnahr 2.0',
    phase: 'IV bosqich',
    status: 'active',
    position: { lat: 40.5351, lng: 70.9432 },
    image: '/assets/mavarounnahr2.jpg',
    description: 'Yangi zamonaviy turar-joy majmuasi.',
    apartmentsCount: 180,
    priceFrom: 58000,
  },
];

export default async function MapPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'map' });
  const tLegend = await getTranslations({ locale, namespace: 'map.legend' });

  const statusLabels = {
    active: { text: tLegend('active'), bg: 'bg-[var(--color-brand-100)] text-[var(--color-brand-900)]' },
    'coming-soon': { text: tLegend('coming_soon'), bg: 'bg-amber-100 text-amber-900' },
    completed: { text: tLegend('completed'), bg: 'bg-gray-200 text-gray-900' },
  };

  return (
    <div className="min-h-screen bg-[var(--color-ink-50)]">
      {/* Header */}
      <header className="border-b border-[var(--color-brand-800)]/8 bg-[var(--color-ink-50)]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-ink-700)] hover:text-[var(--color-ink-900)] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="hidden sm:inline">{t('headline')}</span>
          </Link>

          <h1 className="font-display text-xl lg:text-2xl text-[var(--color-ink-900)] tracking-[-0.01em]">
            {t('headline')} {t('headline_accent')}
          </h1>

          <div className="text-sm text-[var(--color-ink-500)] tabular-nums">
            {projects.length}
          </div>
        </div>
      </header>

      {/* Map + sidebar layout */}
      <div className="max-w-[1800px] mx-auto grid lg:grid-cols-[380px_1fr] gap-0 h-[calc(100vh-65px)]">
        {/* Sidebar — projects list */}
        <aside className="overflow-y-auto bg-[var(--color-ink-50)] border-r border-[var(--color-brand-800)]/8 order-2 lg:order-1">
          <div className="p-5 lg:p-6">
            <div className="text-xs uppercase tracking-[0.2em] text-[var(--color-ink-500)] font-medium mb-4">
              {t('eyebrow')}
            </div>
            <ul className="space-y-3">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="group block rounded-xl overflow-hidden bg-[var(--color-ink-100)] border border-[var(--color-brand-800)]/8 hover:border-[var(--color-brand-800)]/20 transition-all hover:-translate-y-0.5"
                  >
                    {p.image && (
                      <div className="relative h-32 bg-[var(--color-ink-200)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span
                          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${statusLabels[p.status].bg}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {statusLabels[p.status].text}
                        </span>
                      </div>
                    )}
                    <div className="p-4">
                      <div className="text-[11px] text-[var(--color-ink-500)] uppercase tracking-wider font-medium">
                        {p.phase}
                      </div>
                      <h3 className="font-display text-lg text-[var(--color-ink-900)] mt-1 leading-tight">
                        {p.title}
                      </h3>
                      {p.description && (
                        <p className="mt-2 text-xs text-[var(--color-ink-600)] line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>
                      )}
                      {(p.apartmentsCount || p.priceFrom) && (
                        <div className="flex gap-4 mt-3 pt-3 border-t border-[var(--color-brand-800)]/8">
                          {p.apartmentsCount && (
                            <span className="text-xs text-[var(--color-ink-600)]">
                              <strong className="font-display text-base text-[var(--color-ink-900)] tabular-nums">
                                {p.apartmentsCount}+
                              </strong>{' '}
                              xonadon
                            </span>
                          )}
                          {p.priceFrom && (
                            <span className="text-xs text-[var(--color-ink-600)]">
                              <strong className="font-display text-base text-[var(--color-brand-800)] tabular-nums">
                                ${p.priceFrom.toLocaleString()}
                              </strong>
                              &apos;dan
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Map */}
        <div className="order-1 lg:order-2 h-[60vh] lg:h-auto p-3 lg:p-6">
          <ProjectsMap projects={projects} height="100%" className="h-full" />
        </div>
      </div>
    </div>
  );
}
