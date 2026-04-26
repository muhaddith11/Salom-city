'use client';

import { useCallback, useMemo, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer } from './MapContainer';
import { createMarkerIcon } from '@/lib/map/markers';
import {
  ApartmentMarker,
  DEFAULT_BUILDING_ZOOM,
  LatLng,
  ProjectMapConfig,
} from '@/lib/map/types';

interface BuildingMapProps {
  apartments: ApartmentMarker[];
  config: ProjectMapConfig;
  /** Xonadon bosilganda chaqiriladi — ApartmentModal ochish uchun */
  onApartmentClick?: (apartmentId: string) => void;
  className?: string;
  height?: string | number;
}

export function BuildingMap({
  apartments,
  config,
  onApartmentClick,
  className,
  height = 480,
}: BuildingMapProps) {
  const [floorFilter, setFloorFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'available' | 'reserved' | 'sold'
  >('all');

  const floors = useMemo(() => {
    const set = new Set<number>();
    apartments.forEach((a) => {
      if (a.floor !== undefined) set.add(a.floor);
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [apartments]);

  const filtered = useMemo(() => {
    return apartments.filter((a) => {
      if (floorFilter !== 'all' && a.floor !== floorFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      return true;
    });
  }, [apartments, floorFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      available: apartments.filter((a) => a.status === 'available').length,
      reserved: apartments.filter((a) => a.status === 'reserved').length,
      sold: apartments.filter((a) => a.status === 'sold').length,
    }),
    [apartments],
  );

  const onMapReady = useCallback(
    (map: LeafletMap) => {
      let mounted = true;
      const layers: import('leaflet').Layer[] = [];

      (async () => {
        const L = await import('leaflet');

        for (const apt of filtered) {
          if (!mounted) return;

          const icon = await createMarkerIcon({
            variant: 'apartment',
            status: apt.status,
            label: apt.code,
          });

          const marker = L.marker([apt.position.lat, apt.position.lng], {
            icon,
            riseOnHover: true,
            title: `${apt.code} \u2014 ${apt.name}`,
          });

          marker.on('click', () => onApartmentClick?.(apt.id));
          marker.addTo(map);
          layers.push(marker);
        }
      })();

      return () => {
        mounted = false;
        layers.forEach((l) => map.removeLayer(l));
      };
    },
    [filtered, onApartmentClick],
  );

  return (
    <div className={className}>
      {/* Controls bar */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* Status filter */}
        <div className="flex items-center gap-1 bg-[var(--color-ink-100)] rounded-full p-1">
          <FilterChip
            active={statusFilter === 'all'}
            onClick={() => setStatusFilter('all')}
          >
            Barchasi ({apartments.length})
          </FilterChip>
          <FilterChip
            active={statusFilter === 'available'}
            onClick={() => setStatusFilter('available')}
            tone="available"
          >
            Sotuvda ({stats.available})
          </FilterChip>
          <FilterChip
            active={statusFilter === 'reserved'}
            onClick={() => setStatusFilter('reserved')}
            tone="reserved"
          >
            Band ({stats.reserved})
          </FilterChip>
          <FilterChip
            active={statusFilter === 'sold'}
            onClick={() => setStatusFilter('sold')}
            tone="sold"
          >
            Sotilgan ({stats.sold})
          </FilterChip>
        </div>

        {/* Floor filter */}
        {floors.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-ink-500)] font-medium uppercase tracking-wider">
              Qavat
            </span>
            <select
              value={floorFilter}
              onChange={(e) =>
                setFloorFilter(
                  e.target.value === 'all' ? 'all' : Number(e.target.value),
                )
              }
              className="px-3 py-1.5 bg-[var(--color-ink-50)] border border-[var(--color-brand-800)]/15 rounded-lg text-sm text-[var(--color-ink-900)] font-medium cursor-pointer hover:border-[var(--color-brand-800)]/30 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-800)]/20"
            >
              <option value="all">Barcha qavatlar</option>
              {floors.map((f) => (
                <option key={f} value={f}>
                  {f}-qavat
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Map */}
      <div
        className="relative rounded-2xl overflow-hidden border border-[var(--color-brand-800)]/10"
        style={{ height }}
      >
        <MapContainer
          center={config.buildingCenter ?? config.center}
          zoom={config.zoom || DEFAULT_BUILDING_ZOOM}
          minZoom={15}
          maxZoom={20}
          scrollWheelZoom
          tileStyle="carto-voyager"
          boundary={config.boundary}
          onMapReady={onMapReady}
        />

        {/* Counter */}
        <div className="absolute top-4 left-4 z-[500] bg-[var(--color-ink-50)]/95 backdrop-blur-md rounded-xl px-4 py-2.5 shadow-lg border border-[var(--color-brand-800)]/10">
          <div className="text-[10px] uppercase tracking-wider text-[var(--color-ink-500)] font-semibold">
            Ko\u2018rsatilmoqda
          </div>
          <div className="font-display text-xl text-[var(--color-ink-900)] tabular-nums mt-0.5">
            {filtered.length}
            <span className="text-[var(--color-ink-500)] text-base">
              {' '}
              / {apartments.length}
            </span>
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-[var(--color-ink-50)]/95 backdrop-blur-md rounded-2xl px-6 py-4 shadow-lg border border-[var(--color-brand-800)]/10">
              <p className="text-sm text-[var(--color-ink-600)]">
                Ushbu filtrga mos xonadonlar topilmadi
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterChip({
  children,
  active,
  onClick,
  tone,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  tone?: 'available' | 'reserved' | 'sold';
}) {
  const activeStyles = !active
    ? ''
    : tone === 'reserved'
      ? 'bg-amber-100 text-amber-900'
      : tone === 'sold'
        ? 'bg-red-100 text-red-900'
        : tone === 'available'
          ? 'bg-[var(--color-brand-100)] text-[var(--color-brand-900)]'
          : 'bg-[var(--color-ink-900)] text-[var(--color-ink-50)]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
        active
          ? activeStyles
          : 'text-[var(--color-ink-600)] hover:text-[var(--color-ink-900)] hover:bg-[var(--color-ink-50)]'
      }`}
    >
      {children}
    </button>
  );
}
