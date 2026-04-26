'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { ProjectsMap } from '@/components/map';
import { ProjectMarker } from '@/lib/map/types';

const projects: ProjectMarker[] = [
  {
    slug: 'salom-city-quqon-sadosi',
    title: "Salom City — Qo'qon sadosi",
    phase: 'I Bosqich',
    status: 'active',
    position: { lat: 40.53251923607121, lng: 70.92183924595072 },
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80',
    description: "Savdo rastalari bilan uyg'un premium turar-joy. Qo'qon shahri markazida joylashgan.",
    apartmentsCount: 120,
    priceFrom: 35000,
    mapUrl: 'https://maps.app.goo.gl/pgLt4MBjRTDFqBQG8',
  },
  {
    slug: 'salom-city-mavarounnahr',
    title: 'Salom City — Mavarounnahr',
    phase: 'II Bosqich',
    status: 'active',
    position: { lat: 40.52816096362029, lng: 70.9199114423509 },
    image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80',
    description: "Yopiq hovli va bolalar maydonchalari bilan. Qulay infratuzilma.",
    apartmentsCount: 240,
    priceFrom: 42000,
    mapUrl: 'https://maps.app.goo.gl/bhvra3SkP24CLtMz5',
  },
  {
    slug: 'salom-city-yaypan',
    title: 'Salom City — Yaypan',
    phase: 'III Bosqich',
    status: 'coming-soon',
    position: { lat: 40.38052007851543, lng: 70.80685317948603 },
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&q=80',
    description: "Ko'ngilochar va tijorat markazi. Yaypan shahrida yangi hayot.",
    apartmentsCount: 300,
    mapUrl: 'https://maps.app.goo.gl/pRMqzgSBat8sgACU8',
  },
];

export function MapSection() {
  const t = useTranslations('map');

  return (
    <section
      id="map"
      className="relative py-20 lg:py-28 bg-[var(--color-ink-100)] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 lg:mb-14">
          <div className="max-w-2xl">
            <p className="text-[var(--color-brand-700)] text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              {t('eyebrow')}
            </p>
            <h2 className="text-[var(--color-ink-900)] text-3xl lg:text-[44px] font-bold leading-tight tracking-tight">
              {t('headline')}{' '}
              <span className="text-[var(--color-brand-700)]">{t('headline_accent')}</span>
            </h2>
            <p className="mt-4 text-[var(--color-ink-600)] text-base lg:text-[17px] leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
          <Link
            href="/map"
            className="self-start inline-flex items-center gap-2 px-5 py-2.5 border border-[var(--color-brand-700)]/20 rounded-lg text-sm font-semibold text-[var(--color-brand-700)] hover:bg-[var(--color-brand-50)] transition-colors"
          >
            {t('fullscreen')}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        {/* Map */}
        <ProjectsMap
          projects={projects}
          center={{ lat: 40.480, lng: 70.883 }}
          zoom={11}
          height={580}
        />
      </div>
    </section>
  );
}
