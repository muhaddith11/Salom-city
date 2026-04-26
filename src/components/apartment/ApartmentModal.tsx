'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Apartment } from './types';
import { ApartmentGallery } from './ApartmentGallery';
import { FloorPlan2D } from './FloorPlan2D';
import { ApartmentViewer3D } from './ApartmentViewer3D';
import { ApartmentInfo } from './ApartmentInfo';
import { ApartmentLeadForm } from './ApartmentLeadForm';

export interface ApartmentModalProps {
  apartment: Apartment | null;
  open: boolean;
  onClose: () => void;
}

type TabId = 'gallery' | 'plan2d' | 'view3d' | 'info';

export function ApartmentModal({
  apartment,
  open,
  onClose,
}: ApartmentModalProps) {
  const t = useTranslations('apartment_modal');
  const [activeTab, setActiveTab] = useState<TabId>('gallery');
  const [showLeadForm, setShowLeadForm] = useState(false);

  // ESC tugmasi modal'ni yopadi
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showLeadForm) setShowLeadForm(false);
        else onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    // Scroll lock
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, showLeadForm]);

  // Modal ochilganda birinchi tab'ga qaytadi
  useEffect(() => {
    if (open) {
      setActiveTab('gallery');
      setShowLeadForm(false);
    }
  }, [open, apartment?.id]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose],
  );

  if (!open || !apartment) return null;

  const has3D = Boolean(apartment.model3d?.src);

  const tabs: Array<{ id: TabId; label: string; show: boolean }> = [
    { id: 'gallery', label: t('tabs.gallery'), show: apartment.gallery.length > 0 },
    { id: 'plan2d', label: t('tabs.plan2d'), show: true },
    { id: 'view3d', label: t('tabs.view3d'), show: has3D },
    { id: 'info', label: t('tabs.info'), show: true },
  ];

  return (
    <div
      className="apt-backdrop"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="apt-modal-title"
    >
      <div className="apt-modal">
        {/* Header */}
        <header className="apt-header">
          <div className="apt-header-left">
            <span className="apt-code">{apartment.code}</span>
            <div>
              <h2 id="apt-modal-title" className="apt-title">
                {apartment.name}
              </h2>
              <p className="apt-subtitle">
                <span>{apartment.project}</span>
                <span className="apt-dot">\u2022</span>
                <span>{apartment.area} m\u00b2</span>
                {apartment.floor !== undefined && (
                  <>
                    <span className="apt-dot">\u2022</span>
                    <span>{apartment.floor}-{t('floor')}</span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="apt-close"
            onClick={onClose}
            aria-label={t('close')}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {/* Tabs */}
        <nav className="apt-tabs" aria-label="Xonadon bo\u2018limlari">
          {tabs
            .filter((t) => t.show)
            .map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`apt-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
              >
                {tab.label}
              </button>
            ))}
        </nav>

        {/* Body */}
        <div className="apt-body">
          {activeTab === 'gallery' && (
            <ApartmentGallery images={apartment.gallery} />
          )}
          {activeTab === 'plan2d' && (
            <FloorPlan2D plan={apartment.floorPlan} />
          )}
          {activeTab === 'view3d' && apartment.model3d && (
            <ApartmentViewer3D model={apartment.model3d} />
          )}
          {activeTab === 'info' && <ApartmentInfo apartment={apartment} />}
        </div>

        {/* Footer CTA */}
        <footer className="apt-footer">
          <div className="apt-footer-price">
            {apartment.price !== undefined ? (
              <>
                <span className="apt-price-label">Narx</span>
                <span className="apt-price-value">
                  ${apartment.price.toLocaleString('en-US')}
                </span>
                {apartment.pricePerSqm && (
                  <span className="apt-price-sqm">
                    ${apartment.pricePerSqm.toLocaleString('en-US')} / m\u00b2
                  </span>
                )}
              </>
            ) : (
              <span className="apt-price-request">Narx so\u2018rov bo\u2018yicha</span>
            )}
          </div>
          <button
            type="button"
            className="apt-cta"
            onClick={() => setShowLeadForm(true)}
            disabled={apartment.status === 'sold'}
          >
            {apartment.status === 'sold'
              ? 'Sotilgan'
              : apartment.status === 'reserved'
                ? 'Band \u2014 ro\u2018yxatga turish'
                : 'Qiziqtirdi \u2014 bog\u2018lanish'}
          </button>
        </footer>

        {/* Lead form overlay */}
        {showLeadForm && (
          <ApartmentLeadForm
            apartment={apartment}
            onClose={() => setShowLeadForm(false)}
          />
        )}
      </div>

      <style jsx>{`
        .apt-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(12, 24, 20, 0.78);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          z-index: 9999;
          animation: aptFade 0.25s ease-out;
        }

        .apt-modal {
          position: relative;
          width: 100%;
          max-width: 1120px;
          max-height: calc(100vh - 48px);
          background: #fdfcf9;
          border-radius: 24px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow:
            0 1px 0 rgba(255, 255, 255, 0.6) inset,
            0 40px 80px -20px rgba(6, 95, 70, 0.35),
            0 20px 40px -10px rgba(0, 0, 0, 0.25);
          animation: aptSlide 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .apt-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 28px 32px 20px;
          border-bottom: 1px solid rgba(6, 95, 70, 0.08);
        }

        .apt-header-left {
          display: flex;
          gap: 18px;
          align-items: center;
          min-width: 0;
        }

        .apt-code {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #065f46 0%, #047857 100%);
          color: #fdfcf9;
          border-radius: 14px;
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 22px;
          font-weight: 400;
          letter-spacing: 0.5px;
          flex-shrink: 0;
          box-shadow: 0 8px 16px -4px rgba(6, 95, 70, 0.4);
        }

        .apt-title {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 28px;
          font-weight: 400;
          line-height: 1.1;
          color: #0c1814;
          margin: 0 0 4px 0;
          letter-spacing: -0.3px;
        }

        .apt-subtitle {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 14px;
          color: #5c6b65;
          margin: 0;
          display: flex;
          gap: 8px;
          align-items: center;
          flex-wrap: wrap;
        }

        .apt-dot {
          color: #c5cec9;
          font-size: 8px;
        }

        .apt-close {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.12);
          color: #0c1814;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .apt-close:hover {
          background: #0c1814;
          color: #fdfcf9;
          border-color: #0c1814;
        }

        .apt-tabs {
          display: flex;
          gap: 4px;
          padding: 0 32px;
          border-bottom: 1px solid rgba(6, 95, 70, 0.08);
          overflow-x: auto;
          scrollbar-width: none;
        }
        .apt-tabs::-webkit-scrollbar {
          display: none;
        }

        .apt-tab {
          font-family: 'DM Sans', system-ui, sans-serif;
          background: transparent;
          border: none;
          padding: 14px 18px;
          font-size: 14px;
          font-weight: 500;
          color: #5c6b65;
          cursor: pointer;
          position: relative;
          white-space: nowrap;
          transition: color 0.2s ease;
        }
        .apt-tab:hover {
          color: #0c1814;
        }
        .apt-tab.is-active {
          color: #065f46;
        }
        .apt-tab.is-active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 18px;
          right: 18px;
          height: 2px;
          background: #065f46;
          border-radius: 2px 2px 0 0;
        }

        .apt-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          background: #fdfcf9;
        }

        .apt-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 32px;
          border-top: 1px solid rgba(6, 95, 70, 0.08);
          background: #f7f5ef;
        }

        .apt-footer-price {
          display: flex;
          align-items: baseline;
          gap: 12px;
          flex-wrap: wrap;
        }
        .apt-price-label {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 12px;
          color: #5c6b65;
          text-transform: uppercase;
          letter-spacing: 1.2px;
        }
        .apt-price-value {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 32px;
          color: #0c1814;
          letter-spacing: -0.5px;
        }
        .apt-price-sqm {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 13px;
          color: #5c6b65;
        }
        .apt-price-request {
          font-family: 'Instrument Serif', 'Fraunces', Georgia, serif;
          font-size: 22px;
          color: #0c1814;
          font-style: italic;
        }

        .apt-cta {
          font-family: 'DM Sans', system-ui, sans-serif;
          background: #0c1814;
          color: #fdfcf9;
          border: none;
          padding: 14px 26px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          letter-spacing: 0.3px;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .apt-cta:hover:not(:disabled) {
          background: #065f46;
          transform: translateY(-1px);
          box-shadow: 0 8px 20px -4px rgba(6, 95, 70, 0.5);
        }
        .apt-cta:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @keyframes aptFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes aptSlide {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 640px) {
          .apt-backdrop { padding: 0; }
          .apt-modal {
            max-height: 100vh;
            border-radius: 0;
          }
          .apt-header { padding: 20px 20px 16px; }
          .apt-tabs { padding: 0 20px; }
          .apt-body { padding: 20px; }
          .apt-footer {
            padding: 16px 20px;
            flex-direction: column;
            align-items: stretch;
          }
          .apt-cta { width: 100%; padding: 16px; }
          .apt-title { font-size: 22px; }
          .apt-code { width: 48px; height: 48px; font-size: 18px; }
          .apt-price-value { font-size: 26px; }
        }
      `}</style>
    </div>
  );
}
