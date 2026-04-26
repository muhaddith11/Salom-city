'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Apartment } from '@/components/apartment/types';
import { ApartmentModal } from '@/components/apartment';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { CompareTray } from '@/components/compare/CompareTray';
import { CompareModal } from '@/components/compare/CompareModal';
import { useFilterState } from '@/lib/filters/useFilterState';
import { useCompare, getComparedApartments } from '@/lib/filters/useCompare';
import { applyFilters, computeBounds } from '@/lib/filters/apply';
import { countActiveFilters } from '@/lib/filters/types';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/sections/Footer';

/**
 * Flats sahifasi — filter + compare bilan to'liq UX.
 *
 * Suspense wrapper kerak — useSearchParams() Suspense ichida ishlashi kerak
 * (Next.js 15 qat'iy qoidasi).
 */
export default function FlatsPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<LoadingScreen />}>
        <FlatsPageInner />
      </Suspense>
      <Footer />
    </>
  );
}

function FlatsPageInner() {
  const [apartments, setApartments] = useState<Apartment[] | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Apartment | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const { filter, setFilter, clearFilter } = useFilterState();
  const compare = useCompare();

  // Xonadonlarni yuklash
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/apartments?limit=100');
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (cancelled) return;

        const mapped: Apartment[] = (data.items as Array<Record<string, unknown>>).map((a) => ({
          id: String(a.id),
          code: String(a.code),
          name: String(a.name),
          project: String(a.project),
          building: a.building as string | undefined,
          floor: a.floor as number | undefined,
          area: Number(a.area),
          rooms: Number(a.rooms),
          price: a.price as number | undefined,
          pricePerSqm: a.pricePerSqm as number | undefined,
          status: String(a.status).toLowerCase() as Apartment['status'],
          description: a.description as string | undefined,
          gallery: ((a.images as Array<Record<string, unknown>>) ?? []).map((img) => ({
            src: String(img.src),
            thumb: (img.thumb as string | null) ?? undefined,
            alt: String(img.alt),
          })),
          floorPlan: {
            src: String(a.floorPlanUrl),
            alt: (a.floorPlanAlt as string | null) ?? String(a.name),
          },
          model3d: a.model3dUrl
            ? {
                src: String(a.model3dUrl),
                poster: a.model3dPoster as string | undefined,
              }
            : undefined,
          rooms_detail: a.roomsDetail as Array<{ name: string; area: number }> | undefined,
          features: (a.features as string[] | undefined) ?? undefined,
        }));

        setApartments(mapped);
      } catch {
        if (!cancelled) setApartments([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const bounds = useMemo(
    () => computeBounds(apartments ?? []),
    [apartments],
  );

  const filtered = useMemo(
    () => (apartments ? applyFilters(apartments, filter) : []),
    [apartments, filter],
  );

  const compared = useMemo(
    () => (apartments ? getComparedApartments(compare.ids, apartments) : []),
    [apartments, compare.ids],
  );

  const activeFilterCount = countActiveFilters(filter);

  return (
    <div className="fp-page">
      <header className="fp-page-header">
        <div className="fp-page-inner">
          <div>
            <span className="fp-eyebrow">Xonadonlar</span>
            <h1 className="fp-page-title">
              Sizga mos <em>xonadonni</em> toping
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="fp-mobile-open"
            aria-label="Filterni ochish"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
            </svg>
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="fp-mobile-badge">{activeFilterCount}</span>
            )}
          </button>
        </div>
      </header>

      <div className="fp-layout">
        {/* Desktop sidebar */}
        <div className="fp-sidebar">
          <FilterPanel
            filter={filter}
            bounds={bounds}
            onChange={setFilter}
            onClear={clearFilter}
            resultCount={filtered.length}
          />
        </div>

        {/* Mobile drawer */}
        {drawerOpen && (
          <div className="fp-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
            <div className="fp-drawer" onClick={(e) => e.stopPropagation()}>
              <FilterPanel
                filter={filter}
                bounds={bounds}
                onChange={setFilter}
                onClear={clearFilter}
                isDrawer
                onClose={() => setDrawerOpen(false)}
                resultCount={filtered.length}
              />
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="fp-main">
          {apartments === null ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <EmptyState hasFilter={activeFilterCount > 0} onClear={clearFilter} />
          ) : (
            <div className="fp-grid">
              {filtered.map((apt) => (
                <FlatCard
                  key={apt.id}
                  apt={apt}
                  onOpen={() => setSelectedApt(apt)}
                  isInCompare={compare.isInCompare(apt.id)}
                  compareDisabled={compare.isFull && !compare.isInCompare(apt.id)}
                  onToggleCompare={() => compare.toggle(apt.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Apartment modal */}
      <ApartmentModal
        apartment={selectedApt}
        open={!!selectedApt}
        onClose={() => setSelectedApt(null)}
      />

      {/* Compare tray & modal */}
      <CompareTray
        apartments={compared}
        max={compare.max}
        onRemove={compare.remove}
        onOpen={() => setCompareOpen(true)}
        onClear={compare.clear}
      />
      <CompareModal
        apartments={compared}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          compare.remove(id);
          if (compared.length <= 1) setCompareOpen(false);
        }}
      />

      <style jsx>{`
        .fp-page {
          min-height: 100vh;
          background: var(--color-ink-100, #f7f5ef);
          padding-bottom: ${compared.length > 0 ? '140px' : '0'};
          font-family: 'DM Sans', system-ui, sans-serif;
        }
        .fp-page-header {
          background: var(--color-ink-50, #fdfcf9);
          border-bottom: 1px solid rgba(6, 95, 70, 0.08);
          padding-top: 72px; /* account for fixed Navbar */
        }
        .fp-page-inner {
          max-width: 1400px;
          margin: 0 auto;
          padding: 32px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }
        .fp-eyebrow {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: var(--color-brand-800, #065f46);
          font-weight: 500;
        }
        .fp-page-title {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 400;
          color: var(--color-ink-900, #0c1814);
          letter-spacing: -0.02em;
          margin: 6px 0 0 0;
          line-height: 1.05;
        }
        .fp-page-title em {
          font-style: normal;
          color: var(--color-brand-800, #065f46);
        }

        .fp-mobile-open {
          display: none;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: var(--color-ink-900, #0c1814);
          color: var(--color-ink-50, #fdfcf9);
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          position: relative;
        }
        .fp-mobile-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          background: var(--color-brand-500, #10b981);
          color: var(--color-ink-900, #0c1814);
          border-radius: 100px;
          font-size: 11px;
          font-weight: 700;
        }

        .fp-layout {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px 20px;
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 24px;
        }
        .fp-sidebar {
          position: sticky;
          top: 20px;
          align-self: start;
          max-height: calc(100vh - 40px);
          overflow: auto;
        }
        .fp-main {
          min-width: 0;
        }
        .fp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 16px;
        }

        .fp-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(12, 24, 20, 0.6);
          z-index: 50;
          backdrop-filter: blur(4px);
          animation: fadeIn 0.2s ease;
        }
        .fp-drawer {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 88%;
          max-width: 360px;
          background: var(--color-ink-50, #fdfcf9);
          overflow: auto;
          animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }

        @media (max-width: 1024px) {
          .fp-layout {
            grid-template-columns: 1fr;
          }
          .fp-sidebar {
            display: none;
          }
          .fp-mobile-open {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
}

function FlatCard({
  apt,
  onOpen,
  isInCompare,
  compareDisabled,
  onToggleCompare,
}: {
  apt: Apartment;
  onOpen: () => void;
  isInCompare: boolean;
  compareDisabled: boolean;
  onToggleCompare: () => void;
}) {
  const thumb = apt.gallery[0]?.src ?? apt.floorPlan.src;

  return (
    <article className="card">
      <button
        type="button"
        onClick={onOpen}
        className="card-body"
        aria-label={`${apt.code} - ${apt.name} tafsilotlari`}
      >
        <div className="card-img-wrap">
          <Image
            src={thumb}
            alt={apt.gallery[0]?.alt ?? apt.name}
            fill
            sizes="(min-width: 1024px) 300px, 50vw"
            className="card-img"
          />
          <span className="card-code">{apt.code}</span>
          {apt.status !== 'available' && (
            <span
              className="card-status"
              style={{
                background:
                  apt.status === 'reserved' ? '#b45309' : '#991b1b',
              }}
            >
              {apt.status === 'reserved' ? 'Band' : 'Sotilgan'}
            </span>
          )}
        </div>
        <div className="card-info">
          <h3 className="card-name">{apt.name}</h3>
          <div className="card-meta">
            <span>{apt.area} m²</span>
            <span className="card-dot" />
            <span>{apt.rooms} xonali</span>
            {apt.floor !== undefined && (
              <>
                <span className="card-dot" />
                <span>{apt.floor}-qavat</span>
              </>
            )}
          </div>
          <div className="card-price">
            {apt.price ? (
              <span className="card-price-value">
                ${apt.price.toLocaleString('en-US')}
              </span>
            ) : (
              <span className="card-price-request">So&apos;rov bo&apos;yicha</span>
            )}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onToggleCompare}
        disabled={compareDisabled}
        className={`card-compare ${isInCompare ? 'is-active' : ''}`}
        aria-pressed={isInCompare}
        aria-label={isInCompare ? 'Taqqoslashdan olib tashlash' : 'Taqqoslashga qo\u2018shish'}
      >
        {isInCompare ? (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Taqqoslashda
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            Taqqoslash
          </>
        )}
      </button>

      <style jsx>{`
        .card {
          background: var(--color-ink-50, #fdfcf9);
          border: 1px solid rgba(6, 95, 70, 0.08);
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: all 0.2s ease;
        }
        .card:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -8px rgba(6, 95, 70, 0.15);
          border-color: rgba(6, 95, 70, 0.2);
        }
        .card-body {
          display: flex;
          flex-direction: column;
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
          text-align: left;
          flex: 1;
          font-family: inherit;
        }
        .card-img-wrap {
          position: relative;
          aspect-ratio: 4 / 3;
          background: var(--color-ink-200, #ecebe4);
          overflow: hidden;
        }
        .card-img {
          object-fit: cover;
          transition: transform 0.6s ease;
        }
        .card:hover .card-img {
          transform: scale(1.05);
        }
        .card-code {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 4px 10px;
          background: var(--color-brand-800, #065f46);
          color: var(--color-ink-50, #fdfcf9);
          border-radius: 6px;
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 14px;
        }
        .card-status {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 3px 10px;
          color: #fff;
          border-radius: 100px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .card-info {
          padding: 14px 16px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }
        .card-name {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 20px;
          font-weight: 400;
          color: var(--color-ink-900, #0c1814);
          margin: 0;
          letter-spacing: -0.01em;
          line-height: 1.2;
        }
        .card-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--color-ink-600, #5c6b65);
        }
        .card-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: var(--color-ink-400, #b4b3a9);
        }
        .card-price {
          margin-top: 6px;
          padding-top: 10px;
          border-top: 1px solid rgba(6, 95, 70, 0.08);
        }
        .card-price-value {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 22px;
          color: var(--color-ink-900, #0c1814);
          letter-spacing: -0.02em;
        }
        .card-price-request {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 16px;
          font-style: italic;
          color: var(--color-ink-700, #3d4944);
        }
        .card-compare {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 12px;
          background: transparent;
          color: var(--color-ink-700, #3d4944);
          border: none;
          border-top: 1px solid rgba(6, 95, 70, 0.08);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .card-compare:hover:not(:disabled) {
          background: var(--color-ink-100, #f7f5ef);
          color: var(--color-ink-900, #0c1814);
        }
        .card-compare.is-active {
          background: var(--color-brand-50, #ecfdf5);
          color: var(--color-brand-800, #065f46);
        }
        .card-compare:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
      `}</style>
    </article>
  );
}

function SkeletonGrid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          style={{
            background: 'var(--color-ink-50, #fdfcf9)',
            borderRadius: 16,
            border: '1px solid rgba(6,95,70,0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              aspectRatio: '4/3',
              background: 'linear-gradient(90deg, #ecebe4 0%, #f7f5ef 50%, #ecebe4 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.6s infinite',
            }}
          />
          <div style={{ padding: 16 }}>
            <div style={{ height: 18, background: '#ecebe4', borderRadius: 4, marginBottom: 8, width: '60%' }} />
            <div style={{ height: 12, background: '#ecebe4', borderRadius: 4, width: '40%' }} />
          </div>
          <style jsx>{`
            @keyframes shimmer {
              0% { background-position: 200% 0; }
              100% { background-position: -200% 0; }
            }
          `}</style>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  hasFilter,
  onClear,
}: {
  hasFilter: boolean;
  onClear: () => void;
}) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '80px 24px',
        background: 'var(--color-ink-50, #fdfcf9)',
        borderRadius: 16,
        border: '1px dashed rgba(6,95,70,0.15)',
      }}
    >
      <p
        style={{
          fontFamily: 'Instrument Serif, Georgia, serif',
          fontSize: 28,
          color: 'var(--color-ink-800, #1f2a25)',
          margin: 0,
        }}
      >
        Topilmadi
      </p>
      <p
        style={{
          marginTop: 12,
          color: 'var(--color-ink-600, #5c6b65)',
          fontSize: 15,
        }}
      >
        {hasFilter
          ? 'Filterga mos xonadon topilmadi. Filterlarni kengaytirib ko\u2018ring.'
          : 'Xonadonlar tez orada qo\u2018shiladi.'}
      </p>
      {hasFilter && (
        <button
          type="button"
          onClick={onClear}
          style={{
            marginTop: 20,
            padding: '12px 24px',
            background: 'var(--color-ink-900, #0c1814)',
            color: 'var(--color-ink-50, #fdfcf9)',
            border: 'none',
            borderRadius: 10,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 14,
          }}
        >
          Filterni tozalash
        </button>
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-ink-100, #f7f5ef)',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          border: '3px solid rgba(6,95,70,0.2)',
          borderTopColor: 'var(--color-brand-800, #065f46)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
