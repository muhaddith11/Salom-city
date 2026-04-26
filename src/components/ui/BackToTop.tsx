'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

export function BackToTop() {
  const t = useTranslations('footer');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('back_to_top')}
      className={`fixed bottom-6 right-6 lg:bottom-8 lg:right-8 z-40 w-12 h-12 rounded-full bg-[var(--color-ink-900)] text-[var(--color-ink-50)] shadow-lg shadow-black/20 inline-flex items-center justify-center transition-all duration-300 hover:bg-[var(--color-brand-800)] hover:-translate-y-1 ${
        visible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-2 pointer-events-none'
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
