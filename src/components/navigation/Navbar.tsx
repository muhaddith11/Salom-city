'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';

export function Navbar() {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/about', label: t('about') },
    { href: '/#projects', label: t('projects') },
    { href: '/map', label: t('map') },
    { href: '/flats', label: t('flats') },
  ];

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <nav
      aria-label="Asosiy navigatsiya"
      className="fixed top-0 inset-x-0 z-50 bg-[var(--color-ink-900)] border-b border-white/5"
    >
      {/* Top bar — phone + socials */}
      <div className="hidden lg:block border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 h-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Social icons */}
            <a href="https://t.me/salom_city_manager" target="_blank" rel="noopener noreferrer" aria-label="Telegram"
              className="text-white/40 hover:text-[var(--color-brand-300)] transition-colors">
              <TelegramIcon />
            </a>
            <a href="https://www.instagram.com/salomcity.uz/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
              className="text-white/40 hover:text-[var(--color-brand-300)] transition-colors">
              <InstagramIcon />
            </a>
            <a href="https://www.facebook.com/salomqoqoncity" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
              className="text-white/40 hover:text-[var(--color-brand-300)] transition-colors">
              <FacebookIcon />
            </a>
            <a href="https://www.youtube.com/channel/UCTCt2juo-rR1yNVFJ4y2itQ" target="_blank" rel="noopener noreferrer" aria-label="YouTube"
              className="text-white/40 hover:text-[var(--color-brand-300)] transition-colors">
              <YoutubeIcon />
            </a>
          </div>
          <a href="tel:+998915057774"
            className="text-[13px] text-[var(--color-brand-300)] font-semibold tracking-wide hover:text-white transition-colors">
            +998 91 505 77 74
          </a>
        </div>
      </div>

      {/* Main nav */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[68px] gap-6">

          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/logo.png"
              alt="Salom City Development"
              className="h-12 w-auto brightness-0 invert"
            />
          </Link>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="px-4 py-2 text-[13.5px] font-medium text-white/70 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <LanguageSwitcher />
            <Link
              href="/flats"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-brand-700)] hover:bg-[var(--color-brand-600)] text-white rounded-lg text-[13.5px] font-semibold transition-all hover:-translate-y-px"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t('cta')}
            </Link>
          </div>

          {/* Mobile toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-white/10 text-white"
            >
              {open ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden pb-6 pt-2 border-t border-white/8">
            <ul className="flex flex-col gap-1 mt-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 text-base text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="mt-3">
                <Link
                  href="/flats"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 bg-[var(--color-brand-700)] text-white rounded-lg text-sm font-semibold"
                >
                  {t('cta')}
                </Link>
              </li>
              <li className="mt-2 pt-3 border-t border-white/8">
                <a href="tel:+998915057774"
                  className="flex items-center gap-2 px-4 py-2 text-[var(--color-brand-300)] text-sm font-semibold">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13 1 .37 1.97.7 2.91a2 2 0 01-.45 2.11L8.09 10.05a16 16 0 006 6l1.31-1.27a2 2 0 012.11-.45c.94.33 1.91.57 2.91.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  +998 91 505 77 74
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}

function TelegramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 2L2 10l6.5 2.5L17 6l-5 9 4 4 6-17z"/>
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="2" width="20" height="20" rx="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/>
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3V2z"/>
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.97C18.88 4 12 4 12 4s-6.88 0-8.59.45A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.4a2.78 2.78 0 001.95-1.97A29 29 0 0023 12a29 29 0 00-.46-5.58z"/>
      <polygon points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02" fill="white"/>
    </svg>
  );
}
