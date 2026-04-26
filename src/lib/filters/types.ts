/**
 * Filter tizimi uchun tiplar.
 */

export interface FilterState {
  /** Xonalar soni — bir nechta tanlash mumkin */
  rooms: number[];
  /** Loyiha slug'lari */
  projects: string[];
  /** Status: faqat sotuvdagilar odatiy */
  status: Array<'available' | 'reserved' | 'sold'>;
  /** Narx range (USD) */
  priceMin?: number;
  priceMax?: number;
  /** Maydon range (m²) */
  areaMin?: number;
  areaMax?: number;
  /** Qavat range */
  floorMin?: number;
  floorMax?: number;
  /** Saralash */
  sortBy: 'price-asc' | 'price-desc' | 'area-asc' | 'area-desc' | 'newest';
}

export interface FilterBounds {
  /** Ma'lumotlar bazasidagi eng past/yuqori qiymatlar */
  priceMin: number;
  priceMax: number;
  areaMin: number;
  areaMax: number;
  floorMin: number;
  floorMax: number;
  allRooms: number[];
  allProjects: Array<{ slug: string; title: string; count: number }>;
}

export const DEFAULT_FILTER: FilterState = {
  rooms: [],
  projects: [],
  status: ['available'],
  sortBy: 'price-asc',
};

/**
 * Ikkita filter holati bir xilligi tekshiradi (URL serializatsiya uchun).
 */
export function isFilterEqual(a: FilterState, b: FilterState): boolean {
  return (
    arrayEqual(a.rooms, b.rooms) &&
    arrayEqual(a.projects, b.projects) &&
    arrayEqual(a.status, b.status) &&
    a.priceMin === b.priceMin &&
    a.priceMax === b.priceMax &&
    a.areaMin === b.areaMin &&
    a.areaMax === b.areaMax &&
    a.floorMin === b.floorMin &&
    a.floorMax === b.floorMax &&
    a.sortBy === b.sortBy
  );
}

function arrayEqual<T>(a: T[], b: T[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, i) => v === sb[i]);
}

/**
 * Faol filterlar sonini hisoblaydi (badge uchun).
 * `status` va `sortBy` sanalmaydi — ular default qiymatga ega.
 */
export function countActiveFilters(f: FilterState): number {
  let n = 0;
  if (f.rooms.length > 0) n++;
  if (f.projects.length > 0) n++;
  if (f.priceMin !== undefined || f.priceMax !== undefined) n++;
  if (f.areaMin !== undefined || f.areaMax !== undefined) n++;
  if (f.floorMin !== undefined || f.floorMax !== undefined) n++;
  return n;
}
