'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from '@/lib/i18n/navigation';
import { locales, localeNames, localeFlags, Locale } from '@/lib/i18n/config';
import { useTransition, useState, useRef, useEffect } from 'react';

/**
 * Til tanlash komponenti — Navbar'da ishlatiladi.
 *
 * Til o'zgartirilganda joriy sahifa shu til uchun qayta yuklanadi.
 * Masalan: /uz/flats → /ru/flats
 */
export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Tashqarida bosilsa yopiladi
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const switchLocale = (next: Locale) => {
    setOpen(false);
    if (next === locale) return;
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  };

  return (
    <div ref={ref} className="ls-wrap">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Tilni o\u2018zgartirish"
        className={`ls-trigger ${isPending ? 'ls-pending' : ''}`}
        disabled={isPending}
      >
        <span className="ls-flag" aria-hidden>
          {localeFlags[locale]}
        </span>
        <span className="ls-code">{locale.toUpperCase()}</span>
        <svg
          className={`ls-chevron ${open ? 'is-open' : ''}`}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Tilni tanlang"
          className="ls-dropdown"
        >
          {locales.map((loc) => (
            <li key={loc} role="option" aria-selected={loc === locale}>
              <button
                type="button"
                onClick={() => switchLocale(loc)}
                className={`ls-option ${loc === locale ? 'is-active' : ''}`}
              >
                <span className="ls-flag" aria-hidden>
                  {localeFlags[loc]}
                </span>
                <span className="ls-name">{localeNames[loc]}</span>
                {loc === locale && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden
                  >
                    <path
                      d="M20 6L9 17l-5-5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <style jsx>{`
        .ls-wrap {
          position: relative;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .ls-trigger {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 10px;
          cursor: pointer;
          font-family: inherit;
          color: var(--color-ink-900, #0c1814);
          transition: all 0.15s ease;
          font-size: 13px;
          font-weight: 600;
        }
        .ls-trigger:hover:not(:disabled) {
          background: var(--color-ink-100, #f7f5ef);
          border-color: rgba(6, 95, 70, 0.3);
        }
        .ls-trigger.ls-pending {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .ls-flag {
          font-size: 16px;
          line-height: 1;
        }
        .ls-code {
          font-size: 12px;
          letter-spacing: 0.5px;
        }
        .ls-chevron {
          color: var(--color-ink-500, #8a968f);
          transition: transform 0.2s ease;
        }
        .ls-chevron.is-open {
          transform: rotate(180deg);
        }

        .ls-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          min-width: 160px;
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.1);
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
          z-index: 100;
          padding: 4px;
          list-style: none;
          margin: 0;
          animation: lsDrop 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes lsDrop {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .ls-option {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 9px 12px;
          background: transparent;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-family: inherit;
          font-size: 14px;
          color: var(--color-ink-800, #1f2a25);
          transition: background 0.15s ease;
          text-align: left;
        }
        .ls-option:hover {
          background: var(--color-ink-100, #f7f5ef);
        }
        .ls-option.is-active {
          color: var(--color-brand-800, #065f46);
          font-weight: 600;
          background: var(--color-brand-50, #ecfdf5);
        }
        .ls-option .ls-name {
          flex: 1;
        }
        .ls-option :global(svg) {
          color: var(--color-brand-800, #065f46);
          margin-left: auto;
        }
      `}</style>
    </div>
  );
}
