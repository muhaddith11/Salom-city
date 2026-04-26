'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import type { Map as LeafletMap } from 'leaflet';
import { MapContainer } from './MapContainer';
import { createMarkerIcon } from '@/lib/map/markers';
import {
  DEFAULT_CITY_CENTER,
  DEFAULT_ZOOM,
  ProjectMarker,
} from '@/lib/map/types';

interface ProjectsMapProps {
  projects: ProjectMarker[];
  /** Boshlang'ich markaz (berilmasa, barcha markerlardan hisoblanadi) */
  center?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
  /** Balandlik */
  height?: string | number;
}

const statusLabels = {
  active: 'Qurilmoqda',
  'coming-soon': 'Tez orada',
  completed: 'Tayyor',
};

export function ProjectsMap({
  projects,
  center,
  zoom = DEFAULT_ZOOM,
  className,
  height = 520,
}: ProjectsMapProps) {
  const [selected, setSelected] = useState<ProjectMarker | null>(null);

  // Barcha markerlarni qamrab oluvchi markaz
  const computedCenter = useMemo(() => {
    if (center) return center;
    if (projects.length === 0) return DEFAULT_CITY_CENTER;
    const sum = projects.reduce(
      (acc, p) => ({
        lat: acc.lat + p.position.lat,
        lng: acc.lng + p.position.lng,
      }),
      { lat: 0, lng: 0 },
    );
    return {
      lat: sum.lat / projects.length,
      lng: sum.lng / projects.length,
    };
  }, [projects, center]);

  const onMapReady = useCallback(
    (map: LeafletMap) => {
      let mounted = true;

      (async () => {
        const L = await import('leaflet');
        const markers: import('leaflet').Layer[] = [];

        for (const project of projects) {
          if (!mounted) return;

          const icon = await createMarkerIcon({
            variant: 'project',
            status: project.status,
            pulse: project.status === 'active',
          });

          const marker = L.marker([project.position.lat, project.position.lng], {
            icon,
            riseOnHover: true,
            title: project.title,
          });

          marker.on('click', () => setSelected(project));
          marker.addTo(map);
          markers.push(marker);
        }

        // Agar bir nechta marker bo'lsa, hammasini sig'diramiz
        if (mounted && projects.length > 1) {
          const bounds = L.latLngBounds(
            projects.map((p) => [p.position.lat, p.position.lng]),
          );
          map.fitBounds(bounds, { padding: [60, 60], maxZoom: 14 });
        }
      })();

      return () => {
        mounted = false;
      };
    },
    [projects],
  );

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[var(--color-brand-800)]/10 bg-[var(--color-ink-100)] ${className ?? ''}`}
      style={{ height }}
    >
      <MapContainer
        center={computedCenter}
        zoom={zoom}
        minZoom={10}
        maxZoom={18}
        scrollWheelZoom={false}
        tileStyle="carto-positron"
        onMapReady={onMapReady}
      />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[500] bg-[var(--color-ink-50)]/95 backdrop-blur-md rounded-xl p-3 shadow-lg border border-[var(--color-brand-800)]/10">
        <div className="text-[10px] uppercase tracking-wider text-[var(--color-ink-500)] font-semibold mb-2">
          Loyiha holati
        </div>
        <div className="space-y-1.5">
          <LegendItem color="#065f46" ring="#10b981" label="Qurilmoqda" pulse />
          <LegendItem color="#b45309" ring="#f59e0b" label="Tez orada" />
          <LegendItem color="#374151" ring="#9ca3af" label="Tayyor" />
        </div>
      </div>

      {/* Selected project popup */}
      {selected && (
        <ProjectPopup
          project={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function LegendItem({
  color,
  ring,
  label,
  pulse,
}: {
  color: string;
  ring: string;
  label: string;
  pulse?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-[var(--color-ink-700)]">
      <div className="relative w-3 h-3 flex-shrink-0">
        {pulse && (
          <div
            className="absolute inset-0 rounded-full opacity-40 animate-ping"
            style={{ background: ring }}
          />
        )}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: color, boxShadow: `0 0 0 2px ${ring}33` }}
        />
      </div>
      {label}
    </div>
  );
}

function ProjectPopup({
  project,
  onClose,
}: {
  project: ProjectMarker;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute top-4 right-4 z-[500] w-[calc(100%-2rem)] sm:w-80 bg-[var(--color-ink-50)] rounded-2xl shadow-xl border border-[var(--color-brand-800)]/10 overflow-hidden animate-[slideIn_0.3s_cubic-bezier(0.16,1,0.3,1)]"
      style={{
        animationFillMode: 'both',
      }}
    >
      {project.image && (
        <div className="relative w-full h-36 bg-[var(--color-ink-200)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[var(--color-ink-50)]/95 backdrop-blur inline-flex items-center justify-center text-[var(--color-ink-900)] hover:bg-[var(--color-ink-50)] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <span
            className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
              project.status === 'active'
                ? 'bg-[var(--color-brand-800)] text-white'
                : project.status === 'coming-soon'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-gray-800 text-white'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {statusLabels[project.status]}
          </span>
        </div>
      )}

      <div className="p-5">
        <div className="text-[11px] text-[var(--color-ink-500)] uppercase tracking-wider font-medium">
          {project.phase}
        </div>
        <h3 className="font-display text-xl text-[var(--color-ink-900)] mt-1.5 leading-tight tracking-[-0.01em]">
          {project.title}
        </h3>
        {project.description && (
          <p className="mt-3 text-sm text-[var(--color-ink-600)] leading-relaxed line-clamp-2">
            {project.description}
          </p>
        )}

        {(project.apartmentsCount || project.priceFrom) && (
          <div className="flex gap-4 mt-4 pt-4 border-t border-[var(--color-brand-800)]/8">
            {project.apartmentsCount && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--color-ink-500)] font-medium">
                  Xonadonlar
                </div>
                <div className="font-display text-lg text-[var(--color-ink-900)] tabular-nums">
                  {project.apartmentsCount}+
                </div>
              </div>
            )}
            {project.priceFrom && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--color-ink-500)] font-medium">
                  Boshlang\u2018ich narx
                </div>
                <div className="font-display text-lg text-[var(--color-brand-800)] tabular-nums">
                  ${project.priceFrom.toLocaleString('en-US')}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <Link
            href={`/projects/${project.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-[var(--color-ink-900)] text-[var(--color-ink-50)] rounded-xl font-semibold text-sm hover:bg-[var(--color-brand-800)] transition-colors"
          >
            Loyiha haqida
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          {project.mapUrl && (
            <a
              href={project.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[var(--color-brand-800)]/15 text-[var(--color-brand-800)] hover:bg-[var(--color-brand-50)] transition-colors"
              title="Google Maps'da ochish"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </a>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
