'use client';

import dynamic from 'next/dynamic';

/**
 * Leaflet client-side ishlaydi (window/document kerak).
 * Bu wrapper'lar SSR'ni o'chiradi va skeleton loader ko'rsatadi.
 */

export const ProjectsMap = dynamic(
  () => import('./ProjectsMap').then((mod) => ({ default: mod.ProjectsMap })),
  {
    ssr: false,
    loading: () => <MapSkeleton label="Shahar xaritasi yuklanmoqda\u2026" />,
  },
);

export const BuildingMap = dynamic(
  () => import('./BuildingMap').then((mod) => ({ default: mod.BuildingMap })),
  {
    ssr: false,
    loading: () => <MapSkeleton label="Bino xaritasi yuklanmoqda\u2026" />,
  },
);

function MapSkeleton({ label }: { label: string }) {
  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-[var(--color-brand-800)]/10 bg-gradient-to-br from-[var(--color-ink-100)] to-[var(--color-brand-50)]/40"
      style={{ height: 520 }}
    >
      {/* Grid texture */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="#065f46"
              strokeWidth="0.5"
              opacity="0.3"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-3 rounded-full border-2 border-[var(--color-brand-800)]/20 border-t-[var(--color-brand-800)] animate-spin" />
          <p className="text-sm text-[var(--color-ink-600)] font-medium">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
