'use client';

import { useTranslations } from 'next-intl';
import { Apartment } from './types';

interface ApartmentInfoProps {
  apartment: Apartment;
}

export function ApartmentInfo({ apartment }: ApartmentInfoProps) {
  const t = useTranslations('apartment_modal');

  const statusLabel =
    apartment.status === 'available'
      ? t('status.available')
      : apartment.status === 'reserved'
        ? t('status.reserved')
        : t('status.sold');

  const statusColor =
    apartment.status === 'available'
      ? '#065f46'
      : apartment.status === 'reserved'
        ? '#b45309'
        : '#991b1b';

  return (
    <div className="info">
      {/* Top specs grid */}
      <div className="info-specs">
        <Spec label="Xonalar" value={`${apartment.rooms} xonali`} />
        <Spec label="{t('area')}" value={`${apartment.area} m\u00b2`} />
        {apartment.floor !== undefined && (
          <Spec label="Qavat" value={`${apartment.floor}`} />
        )}
        {apartment.building && (
          <Spec label="Bino" value={apartment.building} />
        )}
        <Spec label="Holat" value={statusLabel} color={statusColor} />
      </div>

      {/* Description */}
      {apartment.description && (
        <section className="info-section">
          <h3 className="info-h">{t('description')}</h3>
          <p className="info-desc">{apartment.description}</p>
        </section>
      )}

      {/* Rooms table */}
      {apartment.rooms_detail && apartment.rooms_detail.length > 0 && (
        <section className="info-section">
          <h3 className="info-h">{t('rooms_detail')}</h3>
          <div className="info-rooms">
            {apartment.rooms_detail.map((r, i) => (
              <div key={i} className="info-room">
                <span className="info-room-name">{r.name}</span>
                <span className="info-room-dots" aria-hidden="true" />
                <span className="info-room-area">{r.area} m\u00b2</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      {apartment.features && apartment.features.length > 0 && (
        <section className="info-section">
          <h3 className="info-h">{t('features')}</h3>
          <ul className="info-features">
            {apartment.features.map((f, i) => (
              <li key={i}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <style jsx>{`
        .info {
          display: flex;
          flex-direction: column;
          gap: 32px;
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .info-specs {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 1px;
          background: rgba(6, 95, 70, 0.1);
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(6, 95, 70, 0.1);
        }
        .info-section {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .info-h {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 22px;
          font-weight: 400;
          color: #0c1814;
          margin: 0;
          letter-spacing: -0.3px;
        }
        .info-desc {
          font-size: 15px;
          line-height: 1.65;
          color: #3d4944;
          margin: 0;
          max-width: 70ch;
        }

        .info-rooms {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .info-room {
          display: flex;
          align-items: baseline;
          gap: 8px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(6, 95, 70, 0.08);
        }
        .info-room:last-child { border-bottom: none; }
        .info-room-name {
          font-size: 15px;
          color: #0c1814;
          font-weight: 500;
        }
        .info-room-dots {
          flex: 1;
          border-bottom: 1px dotted rgba(6, 95, 70, 0.3);
          align-self: end;
          margin-bottom: 4px;
        }
        .info-room-area {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 18px;
          color: #065f46;
          font-variant-numeric: tabular-nums;
        }

        .info-features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 10px 20px;
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .info-features li {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: #3d4944;
        }
        .info-features :global(svg) {
          color: #065f46;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}

function Spec({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className="spec">
      <span className="spec-label">{label}</span>
      <span className="spec-value" style={color ? { color } : undefined}>
        {value}
      </span>

      <style jsx>{`
        .spec {
          background: #fdfcf9;
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .spec-label {
          font-size: 11px;
          color: #5c6b65;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 500;
        }
        .spec-value {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 22px;
          color: #0c1814;
          letter-spacing: -0.3px;
        }
      `}</style>
    </div>
  );
}
