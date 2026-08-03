'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Apartment } from '@/components/apartment/types';

interface CompareModalProps {
  apartments: Apartment[];
  open: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
}

/**
 * Yonma-yon taqqoslash modali.
 * Har bir xususiyat bo'yicha eng yaxshi qiymat yashil rang bilan belgilanadi.
 */
export function CompareModal({
  apartments,
  open,
  onClose,
  onRemove,
}: CompareModalProps) {
  const t = useTranslations('compare');

  // ESC bilan yopish
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  // Eng yaxshi qiymatlarni aniqlash
  const lowest = <T extends number>(vals: (T | undefined)[]): T | undefined => {
    const defined = vals.filter((v): v is T => v !== undefined);
    return defined.length > 0 ? (Math.min(...defined) as T) : undefined;
  };
  const highest = <T extends number>(vals: (T | undefined)[]): T | undefined => {
    const defined = vals.filter((v): v is T => v !== undefined);
    return defined.length > 0 ? (Math.max(...defined) as T) : undefined;
  };

  const lowestPrice = lowest(apartments.map((a) => a.price));
  const highestArea = highest(apartments.map((a) => a.area));
  const lowestPricePerSqm = lowest(apartments.map((a) => a.pricePerSqm));

  // Featurelar umumiy to'plami
  const allFeatures = Array.from(
    new Set(apartments.flatMap((a) => a.features ?? [])),
  ).sort();

  return (
    <div className="cm-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cm-modal" role="dialog" aria-labelledby="cm-title" aria-modal="true">
        <header className="cm-header">
          <div>
            <h2 id="cm-title" className="cm-title">
              {t('modal_title')}
            </h2>
            <p className="cm-sub">
              {apartments.length} ta xonadon · Eng yaxshi qiymatlar yashil bilan belgilangan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cm-close"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="cm-body">
          <table className="cm-table">
            <thead>
              <tr>
                <th className="cm-label-col"></th>
                {apartments.map((apt) => (
                  <th key={apt.id} className="cm-apt-col">
                    <div className="cm-apt-header">
                      {apt.gallery[0] && (
                        <Image
                          src={apt.gallery[0].thumb ?? apt.gallery[0].src}
                          alt=""
                          width={240}
                          height={100}
                          sizes="(max-width: 640px) 45vw, 240px"
                          className="cm-apt-img"
                        />
                      )}
                      <div className="cm-apt-info">
                        <span className="cm-apt-code">{apt.code}</span>
                        <h3 className="cm-apt-name">{apt.name}</h3>
                        <div className="cm-apt-proj">{apt.project}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(apt.id)}
                        aria-label={`${apt.code} ni olib tashlash`}
                        className="cm-apt-remove"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label={t('price')}>
                {apartments.map((apt) => (
                  <td
                    key={apt.id}
                    className={`cm-cell ${apt.price === lowestPrice && apt.price !== undefined ? 'is-best' : ''}`}
                  >
                    {apt.price ? (
                      <span className="cm-value-big">
                        ${apt.price.toLocaleString('en-US')}
                      </span>
                    ) : (
                      <span className="cm-muted">So&apos;rov bo&apos;yicha</span>
                    )}
                  </td>
                ))}
              </Row>

              <Row label={t('price_per_sqm')}>
                {apartments.map((apt) => (
                  <td
                    key={apt.id}
                    className={`cm-cell ${apt.pricePerSqm === lowestPricePerSqm && apt.pricePerSqm !== undefined ? 'is-best' : ''}`}
                  >
                    {apt.pricePerSqm ? (
                      <>${apt.pricePerSqm.toLocaleString('en-US')}</>
                    ) : (
                      <span className="cm-muted">—</span>
                    )}
                  </td>
                ))}
              </Row>

              <Row label={t('area')}>
                {apartments.map((apt) => (
                  <td
                    key={apt.id}
                    className={`cm-cell ${apt.area === highestArea ? 'is-best' : ''}`}
                  >
                    <span className="cm-value-big">{apt.area} m²</span>
                  </td>
                ))}
              </Row>

              <Row label={t('rooms')}>
                {apartments.map((apt) => (
                  <td key={apt.id} className="cm-cell">
                    {apt.rooms}
                  </td>
                ))}
              </Row>

              <Row label={t('floor')}>
                {apartments.map((apt) => (
                  <td key={apt.id} className="cm-cell">
                    {apt.floor ?? <span className="cm-muted">—</span>}
                  </td>
                ))}
              </Row>

              <Row label={t('building')}>
                {apartments.map((apt) => (
                  <td key={apt.id} className="cm-cell">
                    {apt.building ?? <span className="cm-muted">—</span>}
                  </td>
                ))}
              </Row>

              <Row label={t('status')}>
                {apartments.map((apt) => {
                  const label =
                    apt.status === 'available'
                      ? t('status_available')
                      : apt.status === 'reserved'
                        ? 'Band'
                        : t('status_sold');
                  const color =
                    apt.status === 'available'
                      ? '#065f46'
                      : apt.status === 'reserved'
                        ? '#b45309'
                        : '#991b1b';
                  return (
                    <td key={apt.id} className="cm-cell">
                      <span
                        className="cm-badge"
                        style={{ background: `${color}15`, color }}
                      >
                        <span className="cm-dot" style={{ background: color }} />
                        {label}
                      </span>
                    </td>
                  );
                })}
              </Row>

              {/* Xonalar batafsil */}
              {apartments.some((a) => (a.rooms_detail?.length ?? 0) > 0) && (
                <Row label={t('rooms_detail')}>
                  {apartments.map((apt) => (
                    <td key={apt.id} className="cm-cell cm-cell-list">
                      {apt.rooms_detail?.length ? (
                        <ul>
                          {apt.rooms_detail.map((r, i) => (
                            <li key={i}>
                              <span>{r.name}</span>
                              <strong>{r.area} m²</strong>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="cm-muted">—</span>
                      )}
                    </td>
                  ))}
                </Row>
              )}

              {/* Feature chizig'i — umumiy featurelar uchun */}
              {allFeatures.length > 0 && (
                <Row label={t('features')}>
                  {apartments.map((apt) => (
                    <td key={apt.id} className="cm-cell cm-cell-list">
                      <ul className="cm-features">
                        {allFeatures.map((f) => {
                          const has = apt.features?.includes(f) ?? false;
                          return (
                            <li
                              key={f}
                              className={has ? 'has' : 'no'}
                            >
                              {has ? (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ) : (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                                </svg>
                              )}
                              <span>{f}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                  ))}
                </Row>
              )}
            </tbody>
          </table>
        </div>

        <style jsx>{`
          .cm-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(12, 24, 20, 0.78);
            backdrop-filter: blur(8px);
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: 'DM Sans', system-ui, sans-serif;
            animation: cmFade 0.25s ease;
          }
          .cm-modal {
            width: 100%;
            max-width: 1200px;
            max-height: calc(100vh - 48px);
            background: var(--color-ink-50, #fdfcf9);
            border-radius: 20px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            animation: cmSlide 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            box-shadow: 0 40px 80px -20px rgba(6, 95, 70, 0.3);
          }
          .cm-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            padding: 24px 28px 20px;
            border-bottom: 1px solid rgba(6, 95, 70, 0.08);
          }
          .cm-title {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 28px;
            font-weight: 400;
            color: var(--color-ink-900, #0c1814);
            margin: 0;
            letter-spacing: -0.3px;
          }
          .cm-sub {
            font-size: 13px;
            color: var(--color-ink-600, #5c6b65);
            margin: 4px 0 0 0;
          }
          .cm-close {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            background: transparent;
            border: 1px solid rgba(6, 95, 70, 0.12);
            color: var(--color-ink-900, #0c1814);
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transition: all 0.15s ease;
          }
          .cm-close:hover {
            background: var(--color-ink-900, #0c1814);
            color: var(--color-ink-50, #fdfcf9);
          }
          .cm-body {
            overflow: auto;
            padding: 0;
            flex: 1;
          }
          .cm-table {
            width: 100%;
            border-collapse: collapse;
            min-width: 600px;
          }
          .cm-label-col {
            width: 160px;
            min-width: 160px;
            padding: 16px 20px;
            text-align: left;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--color-ink-500, #8a968f);
            font-weight: 600;
            background: var(--color-ink-100, #f7f5ef);
            border-bottom: 1px solid rgba(6, 95, 70, 0.08);
            position: sticky;
            left: 0;
            z-index: 2;
          }
          .cm-apt-col {
            padding: 0;
            background: var(--color-ink-100, #f7f5ef);
            border-bottom: 1px solid rgba(6, 95, 70, 0.08);
            min-width: 240px;
            vertical-align: top;
          }
          .cm-apt-header {
            display: flex;
            flex-direction: column;
            gap: 8px;
            padding: 16px 20px;
            position: relative;
          }
          .cm-apt-img {
            width: 100%;
            height: 100px;
            object-fit: cover;
            border-radius: 10px;
            background: var(--color-ink-200, #ecebe4);
          }
          .cm-apt-code {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 3px 8px;
            background: var(--color-brand-800, #065f46);
            color: var(--color-ink-50, #fdfcf9);
            border-radius: 6px;
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 12px;
            align-self: flex-start;
          }
          .cm-apt-name {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 18px;
            font-weight: 400;
            color: var(--color-ink-900, #0c1814);
            margin: 0;
            letter-spacing: -0.2px;
          }
          .cm-apt-proj {
            font-size: 12px;
            color: var(--color-ink-600, #5c6b65);
          }
          .cm-apt-remove {
            position: absolute;
            top: 12px;
            right: 12px;
            width: 24px;
            height: 24px;
            border-radius: 6px;
            background: var(--color-ink-50, #fdfcf9);
            border: 1px solid rgba(6, 95, 70, 0.12);
            color: var(--color-ink-900, #0c1814);
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
          .cm-apt-remove:hover {
            background: #991b1b;
            color: var(--color-ink-50, #fdfcf9);
            border-color: #991b1b;
          }

          .cm-cell {
            padding: 14px 20px;
            font-size: 14px;
            color: var(--color-ink-800, #1f2a25);
            border-bottom: 1px solid rgba(6, 95, 70, 0.06);
            vertical-align: top;
          }
          .cm-cell.is-best {
            background: var(--color-brand-50, #ecfdf5);
            font-weight: 600;
            color: var(--color-brand-900, #064e3b);
            position: relative;
          }
          .cm-cell.is-best::after {
            content: '★';
            position: absolute;
            top: 12px;
            right: 12px;
            color: var(--color-brand-800, #065f46);
            font-size: 10px;
          }
          .cm-value-big {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 20px;
            letter-spacing: -0.3px;
          }
          .cm-muted {
            color: var(--color-ink-500, #8a968f);
          }
          .cm-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 3px 10px;
            border-radius: 100px;
            font-size: 12px;
            font-weight: 500;
          }
          .cm-dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
          }
          .cm-cell-list ul {
            list-style: none;
            padding: 0;
            margin: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
          }
          .cm-cell-list li {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
          }
          .cm-cell-list li strong {
            font-family: 'Instrument Serif', Georgia, serif;
            color: var(--color-brand-800, #065f46);
          }
          .cm-features li.has {
            color: var(--color-ink-900, #0c1814);
          }
          .cm-features li.has :global(svg) {
            color: var(--color-brand-800, #065f46);
          }
          .cm-features li.no {
            color: var(--color-ink-400, #b4b3a9);
            text-decoration: line-through;
          }
          .cm-features li.no :global(svg) {
            color: var(--color-ink-400, #b4b3a9);
          }

          .cm-row-label {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--color-ink-500, #8a968f);
            font-weight: 600;
          }

          @keyframes cmFade {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes cmSlide {
            from { opacity: 0; transform: translateY(20px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }

          @media (max-width: 640px) {
            .cm-backdrop {
              padding: 0;
            }
            .cm-modal {
              max-height: 100vh;
              border-radius: 0;
            }
            .cm-header {
              padding: 16px 20px 14px;
            }
            .cm-title {
              font-size: 22px;
            }
          }
        `}</style>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <tr>
      <td className="cm-row-label-cell">
        <span className="cm-row-label">{label}</span>
      </td>
      {children}
      <style jsx>{`
        .cm-row-label-cell {
          padding: 14px 20px;
          background: var(--color-ink-100, #f7f5ef);
          border-bottom: 1px solid rgba(6, 95, 70, 0.06);
          position: sticky;
          left: 0;
          z-index: 1;
        }
      `}</style>
    </tr>
  );
}
