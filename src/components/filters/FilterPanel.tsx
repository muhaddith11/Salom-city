'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { RangeSlider } from './RangeSlider';
import { FilterBounds, FilterState, countActiveFilters } from '@/lib/filters/types';

interface FilterPanelProps {
  filter: FilterState;
  bounds: FilterBounds;
  onChange: (patch: Partial<FilterState>) => void;
  onClear: () => void;
  /** Mobile uchun — drawer sifatida ishlatiladimi */
  isDrawer?: boolean;
  onClose?: () => void;
  /** Nechta xonadon topildi (header'da ko'rsatish) */
  resultCount?: number;
}

export function FilterPanel({
  filter,
  bounds,
  onChange,
  onClear,
  isDrawer,
  onClose,
  resultCount,
}: FilterPanelProps) {
  const t = useTranslations('filter');
  const activeCount = countActiveFilters(filter);

  const toggleRoom = (room: number) => {
    onChange({
      rooms: filter.rooms.includes(room)
        ? filter.rooms.filter((r) => r !== room)
        : [...filter.rooms, room],
    });
  };

  const toggleProject = (slug: string) => {
    onChange({
      projects: filter.projects.includes(slug)
        ? filter.projects.filter((p) => p !== slug)
        : [...filter.projects, slug],
    });
  };

  const toggleStatus = (s: 'available' | 'reserved' | 'sold') => {
    onChange({
      status: filter.status.includes(s)
        ? filter.status.filter((x) => x !== s)
        : [...filter.status, s],
    });
  };

  return (
    <aside
      className={`filter-panel ${isDrawer ? 'is-drawer' : ''}`}
      aria-label="Filter paneli"
    >
      <header className="fp-header">
        <div>
          <h2 className="fp-title">{t('title')}</h2>
          {resultCount !== undefined && (
            <p className="fp-count">
              {t('results_count', { count: resultCount })}
            </p>
          )}
        </div>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="fp-clear">
            {t('clear')} ({activeCount})
          </button>
        )}
        {isDrawer && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="fp-close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </header>

      <div className="fp-body">
        {/* Xonalar */}
        {bounds.allRooms.length > 0 && (
          <Section title={t('rooms_section')}>
            <div className="fp-chips">
              {bounds.allRooms.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => toggleRoom(r)}
                  className={`fp-chip ${filter.rooms.includes(r) ? 'is-active' : ''}`}
                  aria-pressed={filter.rooms.includes(r)}
                >
                  {r} {t('rooms_section')}
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* Narx */}
        {bounds.priceMax > 0 && (
          <Section title={t('price_section')}>
            <RangeSlider
              min={bounds.priceMin}
              max={bounds.priceMax}
              step={1000}
              valueMin={filter.priceMin}
              valueMax={filter.priceMax}
              onChange={(min, max) => onChange({ priceMin: min, priceMax: max })}
              format={(v) => `$${v.toLocaleString('en-US')}`}
            />
          </Section>
        )}

        {/* Maydon */}
        <Section title={t('area_section')}>
          <RangeSlider
            min={Math.floor(bounds.areaMin)}
            max={Math.ceil(bounds.areaMax)}
            step={1}
            valueMin={filter.areaMin}
            valueMax={filter.areaMax}
            onChange={(min, max) => onChange({ areaMin: min, areaMax: max })}
            format={(v) => `${v} m²`}
          />
        </Section>

        {/* Qavat */}
        {bounds.floorMax > 0 && (
          <Section title={t('floor_section')}>
            <RangeSlider
              min={bounds.floorMin}
              max={bounds.floorMax}
              step={1}
              valueMin={filter.floorMin}
              valueMax={filter.floorMax}
              onChange={(min, max) => onChange({ floorMin: min, floorMax: max })}
              format={(v) => `${v}-qavat`}
            />
          </Section>
        )}

        {/* Loyihalar */}
        {bounds.allProjects.length > 1 && (
          <Section title={t('project_section')}>
            <div className="fp-list">
              {bounds.allProjects.map((p) => (
                <label key={p.slug} className="fp-check">
                  <input
                    type="checkbox"
                    checked={filter.projects.includes(p.title)}
                    onChange={() => toggleProject(p.title)}
                  />
                  <span className="fp-check-label">{p.title}</span>
                  <span className="fp-check-count">{p.count}</span>
                </label>
              ))}
            </div>
          </Section>
        )}

        {/* Status */}
        <Section title={t('status_section')}>
          <div className="fp-list">
            {(['available', 'reserved', 'sold'] as const).map((s) => (
              <label key={s} className="fp-check">
                <input
                  type="checkbox"
                  checked={filter.status.includes(s)}
                  onChange={() => toggleStatus(s)}
                />
                <span className="fp-check-label">
                  {s === 'available'
                    ? t('status.available')
                    : s === 'reserved'
                      ? 'Band qilingan'
                      : t('status.sold')}
                </span>
              </label>
            ))}
          </div>
        </Section>

        {/* Saralash */}
        <Section title={t('sort_section')}>
          <select
            value={filter.sortBy}
            onChange={(e) =>
              onChange({ sortBy: e.target.value as FilterState['sortBy'] })
            }
            className="fp-select"
          >
            <option value="price-asc">{t('sort.price_asc')}</option>
            <option value="price-desc">{t('sort.price_desc')}</option>
            <option value="area-asc">{t('sort.area_asc')}</option>
            <option value="area-desc">{t('sort.area_desc')}</option>
            <option value="newest">{t('sort.newest')}</option>
          </select>
        </Section>
      </div>

      {isDrawer && resultCount !== undefined && (
        <footer className="fp-footer">
          <button type="button" onClick={onClose} className="fp-apply">
            {resultCount} {t('apply')}
          </button>
        </footer>
      )}

      <style jsx>{`
        .filter-panel {
          background: var(--color-ink-50, #fdfcf9);
          font-family: 'DM Sans', system-ui, sans-serif;
          display: flex;
          flex-direction: column;
          border-radius: 16px;
          border: 1px solid rgba(6, 95, 70, 0.08);
        }
        .filter-panel.is-drawer {
          border-radius: 0;
          border: none;
          height: 100%;
          max-height: 100vh;
        }
        .fp-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          padding: 20px 20px 16px;
          border-bottom: 1px solid rgba(6, 95, 70, 0.08);
        }
        .fp-title {
          font-family: 'Instrument Serif', Georgia, serif;
          font-size: 22px;
          font-weight: 400;
          color: var(--color-ink-900, #0c1814);
          margin: 0;
          letter-spacing: -0.3px;
        }
        .fp-count {
          font-size: 12px;
          color: var(--color-ink-600, #5c6b65);
          margin: 2px 0 0 0;
        }
        .fp-count strong {
          color: var(--color-ink-900, #0c1814);
          font-weight: 600;
        }
        .fp-clear {
          background: transparent;
          border: none;
          color: var(--color-brand-800, #065f46);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          transition: background 0.15s ease;
        }
        .fp-clear:hover {
          background: rgba(6, 95, 70, 0.08);
        }
        .fp-close {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.12);
          color: var(--color-ink-900, #0c1814);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .fp-body {
          padding: 4px 20px 20px;
          overflow-y: auto;
          flex: 1;
        }
        .fp-footer {
          padding: 16px 20px;
          border-top: 1px solid rgba(6, 95, 70, 0.08);
          background: var(--color-ink-100, #f7f5ef);
        }
        .fp-apply {
          width: 100%;
          padding: 14px;
          background: var(--color-ink-900, #0c1814);
          color: var(--color-ink-50, #fdfcf9);
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          transition: background 0.15s ease;
        }
        .fp-apply:hover {
          background: var(--color-brand-800, #065f46);
        }

        .fp-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .fp-chip {
          padding: 8px 14px;
          background: transparent;
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 100px;
          font-size: 13px;
          font-weight: 500;
          color: var(--color-ink-700, #3d4944);
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .fp-chip:hover {
          border-color: var(--color-brand-800, #065f46);
          color: var(--color-ink-900, #0c1814);
        }
        .fp-chip.is-active {
          background: var(--color-ink-900, #0c1814);
          color: var(--color-ink-50, #fdfcf9);
          border-color: var(--color-ink-900, #0c1814);
        }

        .fp-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .fp-check {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 0;
          cursor: pointer;
          font-size: 14px;
          color: var(--color-ink-800, #1f2a25);
        }
        .fp-check input[type='checkbox'] {
          width: 18px;
          height: 18px;
          accent-color: var(--color-brand-800, #065f46);
          cursor: pointer;
          flex-shrink: 0;
        }
        .fp-check-label {
          flex: 1;
        }
        .fp-check-count {
          font-size: 11px;
          color: var(--color-ink-500, #8a968f);
          font-variant-numeric: tabular-nums;
          background: var(--color-ink-100, #f7f5ef);
          padding: 2px 8px;
          border-radius: 100px;
        }

        .fp-select {
          width: 100%;
          padding: 10px 14px;
          background: var(--color-ink-100, #f7f5ef);
          border: 1px solid rgba(6, 95, 70, 0.15);
          border-radius: 10px;
          font-size: 13px;
          color: var(--color-ink-900, #0c1814);
          font-family: inherit;
          cursor: pointer;
        }
        .fp-select:focus {
          outline: none;
          border-color: var(--color-brand-800, #065f46);
        }
      `}</style>
    </aside>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="section">
      <h3 className="section-title">{title}</h3>
      <div className="section-body">{children}</div>
      <style jsx>{`
        .section {
          padding: 20px 0;
          border-bottom: 1px solid rgba(6, 95, 70, 0.06);
        }
        .section:last-child {
          border-bottom: none;
        }
        .section-title {
          font-size: 11px;
          font-weight: 600;
          color: var(--color-ink-500, #8a968f);
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 0 0 14px 0;
        }
      `}</style>
    </section>
  );
}
