'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/sections/Footer';

export default function NotFound() {
  const t = useTranslations('not_found');

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center px-5 py-24">
        <div className="text-center max-w-xl">
          <div className="font-display text-[120px] lg:text-[180px] text-[var(--color-brand-800)] tracking-[-0.05em] leading-none">
            404
          </div>
          <h1 className="font-display text-3xl lg:text-5xl text-[var(--color-ink-900)] tracking-[-0.02em] mt-4">
            {t('title')}
          </h1>
          <p className="mt-5 text-[var(--color-ink-600)] text-lg">
            {t('subtitle')}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-10 px-7 py-4 bg-[var(--color-ink-900)] text-[var(--color-ink-50)] rounded-xl font-semibold text-[15px] hover:bg-[var(--color-brand-800)] transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t('back')}
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
