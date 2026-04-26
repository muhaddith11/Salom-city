'use client';

import { useTranslations } from 'next-intl';
import { Apartment } from '@/components/apartment/types';

interface CompareTrayProps {
  apartments: Apartment[];
  max: number;
  onRemove: (id: string) => void;
  onOpen: () => void;
  onClear: () => void;
}

/**
 * Pastki sticky bar — tanlangan xonadonlar (0-3 ta).
 * 2 va undan ko'pi bo'lsa "Taqqoslash" tugmasi faol bo'ladi.
 */
export function CompareTray({
  apartments,
  max,
  onRemove,
  onOpen,
  onClear,
}: CompareTrayProps) {
  const t = useTranslations('compare');
  if (apartments.length === 0) return null;

  const slots = Array.from({ length: max }, (_, i) => apartments[i] ?? null);

  return (
    <div className="tray">
      <div className="tray-inner">
        <div className="tray-label">
          <span className="tray-label-title">{t('count_label')}</span>
          <span className="tray-label-count">
            {apartments.length} / {max}
          </span>
        </div>

        <div className="tray-slots">
          {slots.map((apt, i) =>
            apt ? (
              <div key={apt.id} className="tray-slot tray-slot-filled">
                <span className="tray-slot-code">{apt.code}</span>
                <div className="tray-slot-info">
                  <div className="tray-slot-name">{apt.name}</div>
                  <div className="tray-slot-sub">{apt.area} m²</div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(apt.id)}
                  className="tray-slot-remove"
                  aria-label={`${apt.code} ni olib tashlash`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ) : (
              <div key={`empty-${i}`} className="tray-slot tray-slot-empty">
                <span className="tray-slot-plus">+</span>
                <span className="tray-slot-hint">{t('add_more')}</span>
              </div>
            ),
          )}
        </div>

        <div className="tray-actions">
          <button type="button" onClick={onClear} className="tray-clear">
            {t('clear')}
          </button>
          <button
            type="button"
            onClick={onOpen}
            disabled={apartments.length < 2}
            className="tray-open"
          >
            {t('open')}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <style jsx>{`
        .tray {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 40;
          background: var(--color-ink-900, #0c1814);
          color: var(--color-ink-50, #fdfcf9);
          padding: 14px 16px;
          box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.15);
          animation: trayUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        @keyframes trayUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .tray-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: auto 1fr auto;
          gap: 16px;
          align-items: center;
        }
        .tray-label {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .tray-label-title {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: rgba(253, 252, 249, 0.5);
          font-weight: 500;
        }
        .tray-label-count {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 20px;
          tabular-nums: true;
        }

        .tray-slots {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .tray-slots::-webkit-scrollbar {
          display: none;
        }
        .tray-slot {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 10px;
          min-width: 180px;
        }
        .tray-slot-filled {
          background: rgba(253, 252, 249, 0.08);
          border: 1px solid rgba(253, 252, 249, 0.1);
        }
        .tray-slot-empty {
          background: transparent;
          border: 1px dashed rgba(253, 252, 249, 0.15);
          justify-content: center;
          color: rgba(253, 252, 249, 0.4);
        }
        .tray-slot-plus {
          font-size: 18px;
          font-weight: 300;
        }
        .tray-slot-hint {
          font-size: 12px;
        }
        .tray-slot-code {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: var(--color-brand-800, #065f46);
          color: var(--color-ink-50, #fdfcf9);
          border-radius: 8px;
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 14px;
          flex-shrink: 0;
        }
        .tray-slot-info {
          flex: 1;
          min-width: 0;
        }
        .tray-slot-name {
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .tray-slot-sub {
          font-size: 11px;
          color: rgba(253, 252, 249, 0.5);
        }
        .tray-slot-remove {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(253, 252, 249, 0.1);
          border: none;
          color: var(--color-ink-50, #fdfcf9);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background 0.15s ease;
        }
        .tray-slot-remove:hover {
          background: rgba(253, 252, 249, 0.2);
        }

        .tray-actions {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .tray-clear {
          background: transparent;
          border: none;
          color: rgba(253, 252, 249, 0.6);
          font-size: 12px;
          cursor: pointer;
          padding: 6px 10px;
          border-radius: 6px;
          font-family: inherit;
          transition: color 0.15s ease;
        }
        .tray-clear:hover {
          color: var(--color-ink-50, #fdfcf9);
        }
        .tray-open {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 11px 18px;
          background: var(--color-brand-500, #10b981);
          color: var(--color-ink-900, #0c1814);
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .tray-open:hover:not(:disabled) {
          background: var(--color-brand-300, #6ee7b7);
          transform: translateY(-1px);
        }
        .tray-open:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .tray-inner {
            grid-template-columns: 1fr;
            gap: 10px;
          }
          .tray-slots {
            order: 2;
          }
          .tray-label {
            order: 1;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
          .tray-label-title {
            font-size: 10px;
          }
          .tray-label-count {
            font-size: 16px;
          }
          .tray-actions {
            order: 3;
            justify-content: space-between;
          }
          .tray-open {
            flex: 1;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
