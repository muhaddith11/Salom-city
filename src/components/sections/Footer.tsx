'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';

const socials = [
  {
    href: 'https://t.me/salom_city_manager', label: 'Telegram',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 2L2 10l6.5 2.5L17 6l-5 9 4 4 6-17z"/></svg>,
  },
  {
    href: 'https://www.instagram.com/salomcity.uz/?hl=en', label: 'Instagram',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>,
  },
  {
    href: 'https://www.facebook.com/salomqoqoncity', label: 'Facebook',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3V2z"/></svg>,
  },
  {
    href: 'https://www.youtube.com/channel/UCTCt2juo-rR1yNVFJ4y2itQ', label: 'YouTube',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.97C18.88 4 12 4 12 4s-6.88 0-8.59.45A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.4a2.78 2.78 0 001.95-1.97A29 29 0 0023 12a29 29 0 00-.46-5.58z"/><polygon points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02" fill="white"/></svg>,
  },
];

export function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');

  const navLinks = [
    { href: '/about', label: tNav('about') },
    { href: '/#projects', label: tNav('projects') },
    { href: '/map', label: tNav('map') },
    { href: '/flats', label: tNav('flats') },
  ];

  return (
    <footer className="bg-[var(--color-ink-900)] text-white/60">

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8">

          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="mb-5">
              <Image
                src="/assets/logo.png"
                alt="Salom City Development"
                width={150}
                height={40}
                className="h-10 w-auto"
              />
            </div>
            <p className="text-sm leading-relaxed max-w-xs text-pretty">
              {t('description')}
            </p>
            {/* Socials */}
            <div className="mt-6 flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-lg border border-white/10 text-white/40 hover:bg-[var(--color-brand-700)] hover:border-[var(--color-brand-700)] hover:text-white flex items-center justify-center transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-5">
              {t('sections_title')}
            </h4>
            <ul className="space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm hover:text-[var(--color-brand-300)] transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-5">
              Telefon
            </h4>
            <ul className="space-y-3">
              <li>
                <a href="tel:+998915057774" className="text-sm hover:text-[var(--color-brand-300)] transition-colors flex items-center gap-2">
                  <PhoneIcon />
                  +998 91 505 77 74
                </a>
              </li>
              <li>
                <a href="tel:+998970007774" className="text-sm hover:text-[var(--color-brand-300)] transition-colors flex items-center gap-2">
                  <PhoneIcon />
                  +998 97 000 77 74
                </a>
              </li>
              <li>
                <a href="mailto:info@salomcity.uz" className="text-sm hover:text-[var(--color-brand-300)] transition-colors flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  info@salomcity.uz
                </a>
              </li>
            </ul>
          </div>

          {/* Working hours */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-5">
              Ish vaqti
            </h4>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-white/30 text-xs uppercase tracking-wider mb-1">Sotuv bo‘limi</div>
                <div>Dushanba – Juma: 09:00 – 19:00</div>
                <div>Shanba: 10:00 – 17:00</div>
              </div>
              <div>
                <div className="text-white/30 text-xs uppercase tracking-wider mb-1">Ofis</div>
                <div>Dushanba – Juma: 09:00 – 18:00</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-14 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="text-xs text-white/25">
            {t('rights', { year: new Date().getFullYear() })}
          </span>
          <a href="#top" className="text-xs text-white/25 hover:text-white/60 transition-colors">
            ↑ {t('back_to_top')}
          </a>
        </div>
      </div>
    </footer>
  );
}

function PhoneIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13 1 .37 1.97.7 2.91a2 2 0 01-.45 2.11L8.09 10.05a16 16 0 006 6l1.31-1.27a2 2 0 012.11-.45c.94.33 1.91.57 2.91.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
