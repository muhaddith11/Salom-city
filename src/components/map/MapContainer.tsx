'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { Map as LeafletMap, LatLngExpression, TileLayerOptions } from 'leaflet';
import { LatLng } from '@/lib/map/types';

export interface MapContainerProps {
  center: LatLng;
  zoom: number;
  minZoom?: number;
  maxZoom?: number;
  scrollWheelZoom?: boolean;
  zoomControl?: boolean;
  /** Child renderer — map instance berilganda markerlar qo'shish uchun */
  onMapReady?: (map: LeafletMap) => void | (() => void);
  className?: string;
  style?: React.CSSProperties;
  /** Tile provider: "osm" (default) yoki "carto-positron" (clean, brand bilan mos) */
  tileStyle?: 'osm' | 'carto-positron' | 'carto-voyager';
  /** Xarita chegarasi (ma'lum zonani chetga chiqarmaslik uchun) */
  maxBounds?: [LatLng, LatLng];
  /** Boundary polygon — loyiha chegarasini chizish uchun */
  boundary?: LatLng[];
}

const TILE_PROVIDERS: Record<
  NonNullable<MapContainerProps['tileStyle']>,
  { url: string; options: TileLayerOptions }
> = {
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    options: {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    },
  },
  'carto-positron': {
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    options: {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    },
  },
  'carto-voyager': {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    options: {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    },
  },
};

/**
 * Leaflet xaritasini inkapsulyatsiya qiluvchi komponent.
 *
 * Eslatma: bu fayl faqat client-side ishlaydi ('use client' va dynamic import).
 * Uni Server Component'dan ishlatish uchun `dynamic(..., { ssr: false })` bilan
 * o'rang — `MapContainer.dynamic.tsx` faylini ko'ring.
 */
export function MapContainer({
  center,
  zoom,
  minZoom,
  maxZoom,
  scrollWheelZoom = false,
  zoomControl = true,
  onMapReady,
  className,
  style,
  tileStyle = 'carto-positron',
  maxBounds,
  boundary,
}: MapContainerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  const init = useCallback(async () => {
    if (!containerRef.current || mapRef.current) return;

    // Dynamic import — Leaflet SSR-safe
    const L = await import('leaflet');
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore – CSS import resolved by Next.js webpack, no TS types needed
    await import('leaflet/dist/leaflet.css');

    const provider = TILE_PROVIDERS[tileStyle];

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng] as LatLngExpression,
      zoom,
      minZoom,
      maxZoom,
      scrollWheelZoom,
      zoomControl,
      attributionControl: true,
    });

    if (maxBounds) {
      map.setMaxBounds([
        [maxBounds[0].lat, maxBounds[0].lng],
        [maxBounds[1].lat, maxBounds[1].lng],
      ]);
    }

    L.tileLayer(provider.url, provider.options).addTo(map);

    // Boundary polygon (agar berilgan bo'lsa)
    if (boundary && boundary.length >= 3) {
      L.polygon(
        boundary.map((p) => [p.lat, p.lng] as [number, number]),
        {
          color: '#065f46',
          weight: 2,
          opacity: 0.6,
          fillColor: '#10b981',
          fillOpacity: 0.1,
          dashArray: '5, 8',
        },
      ).addTo(map);
    }

    mapRef.current = map;

    if (onMapReady) {
      const cleanup = onMapReady(map);
      if (typeof cleanup === 'function') cleanupRef.current = cleanup;
    }
  }, [
    center,
    zoom,
    minZoom,
    maxZoom,
    scrollWheelZoom,
    zoomControl,
    tileStyle,
    maxBounds,
    boundary,
    onMapReady,
  ]);

  useEffect(() => {
    init();
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Markaz yoki zoom tashqaridan o'zgarsa
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([center.lat, center.lng], zoom, { animate: true });
  }, [center.lat, center.lng, zoom]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 320,
        background: '#f7f5ef',
        ...style,
      }}
      aria-label="Interaktiv xarita"
      role="application"
    />
  );
}
