import type { DivIcon } from 'leaflet';

/**
 * Custom SVG markerlar — Salom City brand ranglarida.
 * Leaflet'ning default marker rasmlariga bog'liq emas (bu Next.js bilan
 * muammolarga olib keladi).
 */

interface MarkerOptions {
  variant: 'project' | 'apartment' | 'building';
  status?: 'active' | 'coming-soon' | 'completed' | 'available' | 'reserved' | 'sold';
  label?: string;
  pulse?: boolean;
}

const palette = {
  active: { bg: '#065f46', fg: '#fdfcf9', ring: '#10b981' },
  'coming-soon': { bg: '#b45309', fg: '#fdfcf9', ring: '#f59e0b' },
  completed: { bg: '#374151', fg: '#fdfcf9', ring: '#9ca3af' },
  available: { bg: '#065f46', fg: '#fdfcf9', ring: '#10b981' },
  reserved: { bg: '#b45309', fg: '#fdfcf9', ring: '#f59e0b' },
  sold: { bg: '#991b1b', fg: '#fdfcf9', ring: '#ef4444' },
};

/**
 * Loyiha markeri — katta, pin shaklida, brendli.
 */
function projectMarkerSvg(opts: {
  bg: string;
  fg: string;
  ring: string;
  label?: string;
  pulse: boolean;
}): string {
  const pulseAnim = opts.pulse
    ? `<circle cx="24" cy="24" r="10" fill="${opts.ring}" opacity="0.4">
         <animate attributeName="r" values="10;22;10" dur="2s" repeatCount="indefinite" />
         <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite" />
       </circle>`
    : '';

  return `
    <svg width="48" height="60" viewBox="0 0 48 60" xmlns="http://www.w3.org/2000/svg" fill="none">
      <!-- Pulse animation -->
      ${pulseAnim}
      <!-- Drop shadow -->
      <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
        <feOffset dx="0" dy="2" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.35" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <!-- Pin body -->
      <g filter="url(#shadow)">
        <path d="M24 0C11.85 0 2 9.85 2 22c0 16 22 38 22 38s22-22 22-38C46 9.85 36.15 0 24 0z"
              fill="${opts.bg}"/>
        <circle cx="24" cy="22" r="15" fill="${opts.ring}" opacity="0.25"/>
        <circle cx="24" cy="22" r="11" fill="${opts.fg}"/>
        ${
          opts.label
            ? `<text x="24" y="27" text-anchor="middle"
                     font-family="Instrument Serif, Georgia, serif"
                     font-size="14" fill="${opts.bg}"
                     font-weight="500">${escapeHtml(opts.label)}</text>`
            : `<circle cx="24" cy="22" r="5" fill="${opts.bg}"/>`
        }
      </g>
    </svg>
  `;
}

/**
 * Xonadon markeri — kichikroq, doiracha, balandlik darajasi bilan.
 */
function apartmentMarkerSvg(opts: {
  bg: string;
  fg: string;
  ring: string;
  label?: string;
}): string {
  return `
    <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" fill="none">
      <filter id="shadow-sm" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" />
        <feOffset dx="0" dy="1.5" />
        <feComponentTransfer><feFuncA type="linear" slope="0.3" /></feComponentTransfer>
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <g filter="url(#shadow-sm)">
        <circle cx="18" cy="18" r="15" fill="${opts.ring}" opacity="0.2"/>
        <circle cx="18" cy="18" r="13" fill="${opts.bg}"/>
        <circle cx="18" cy="18" r="11" fill="${opts.fg}"/>
        ${
          opts.label
            ? `<text x="18" y="22" text-anchor="middle"
                     font-family="Instrument Serif, Georgia, serif"
                     font-size="11" fill="${opts.bg}"
                     font-weight="500">${escapeHtml(opts.label)}</text>`
            : ''
        }
      </g>
    </svg>
  `;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Leaflet DivIcon yaratadi. Faqat client-side chaqiriladi.
 */
export async function createMarkerIcon(opts: MarkerOptions): Promise<DivIcon> {
  const L = await import('leaflet');
  const status = opts.status ?? 'active';
  const colors =
    palette[status as keyof typeof palette] ?? palette.active;

  const svg =
    opts.variant === 'project'
      ? projectMarkerSvg({
          ...colors,
          label: opts.label,
          pulse: opts.pulse ?? false,
        })
      : apartmentMarkerSvg({ ...colors, label: opts.label });

  const size = opts.variant === 'project' ? [48, 60] : [36, 36];
  const anchor = opts.variant === 'project' ? [24, 60] : [18, 18];

  return L.divIcon({
    html: svg,
    className: 'salomcity-marker',
    iconSize: size as [number, number],
    iconAnchor: anchor as [number, number],
    popupAnchor: [0, -size[1] + 10],
  });
}
