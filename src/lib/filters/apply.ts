import { Apartment } from '@/components/apartment/types';
import { FilterBounds, FilterState } from './types';

/**
 * Xonadonlar ro'yxatini filter va sort qiladi.
 * Client-side amalga oshiriladi — tezkor UI uchun.
 */
export function applyFilters(
  apartments: Apartment[],
  filter: FilterState,
): Apartment[] {
  const filtered = apartments.filter((a) => {
    if (filter.status.length > 0 && !filter.status.includes(a.status)) {
      return false;
    }
    if (filter.rooms.length > 0 && !filter.rooms.includes(a.rooms)) {
      return false;
    }
    if (
      filter.projects.length > 0 &&
      !filter.projects.some((p) => a.project.toLowerCase().includes(p.toLowerCase()))
    ) {
      return false;
    }
    if (filter.priceMin !== undefined && (a.price ?? 0) < filter.priceMin) {
      return false;
    }
    if (filter.priceMax !== undefined && (a.price ?? Infinity) > filter.priceMax) {
      return false;
    }
    if (filter.areaMin !== undefined && a.area < filter.areaMin) return false;
    if (filter.areaMax !== undefined && a.area > filter.areaMax) return false;
    if (
      filter.floorMin !== undefined &&
      (a.floor === undefined || a.floor < filter.floorMin)
    ) {
      return false;
    }
    if (
      filter.floorMax !== undefined &&
      (a.floor === undefined || a.floor > filter.floorMax)
    ) {
      return false;
    }
    return true;
  });

  return sortApartments(filtered, filter.sortBy);
}

function sortApartments(
  apartments: Apartment[],
  sortBy: FilterState['sortBy'],
): Apartment[] {
  const sorted = [...apartments];
  switch (sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
      break;
    case 'price-desc':
      sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      break;
    case 'area-asc':
      sorted.sort((a, b) => a.area - b.area);
      break;
    case 'area-desc':
      sorted.sort((a, b) => b.area - a.area);
      break;
    case 'newest':
      // id'da createdAt yo'q — ID order'da qoldiramiz
      break;
  }
  return sorted;
}

/**
 * Ma'lumotlar bazasidan filter chegaralarini hisoblaydi.
 */
export function computeBounds(apartments: Apartment[]): FilterBounds {
  if (apartments.length === 0) {
    return {
      priceMin: 0,
      priceMax: 1,
      areaMin: 0,
      areaMax: 1,
      floorMin: 0,
      floorMax: 1,
      allRooms: [],
      allProjects: [],
    };
  }

  const prices = apartments
    .map((a) => a.price)
    .filter((p): p is number => p !== undefined);
  const areas = apartments.map((a) => a.area);
  const floors = apartments
    .map((a) => a.floor)
    .filter((f): f is number => f !== undefined);

  const roomsSet = new Set<number>();
  apartments.forEach((a) => roomsSet.add(a.rooms));

  const projectsMap = new Map<string, number>();
  apartments.forEach((a) => {
    projectsMap.set(a.project, (projectsMap.get(a.project) ?? 0) + 1);
  });

  return {
    priceMin: prices.length > 0 ? Math.min(...prices) : 0,
    priceMax: prices.length > 0 ? Math.max(...prices) : 0,
    areaMin: areas.length > 0 ? Math.min(...areas) : 0,
    areaMax: areas.length > 0 ? Math.max(...areas) : 0,
    floorMin: floors.length > 0 ? Math.min(...floors) : 0,
    floorMax: floors.length > 0 ? Math.max(...floors) : 0,
    allRooms: Array.from(roomsSet).sort((a, b) => a - b),
    allProjects: Array.from(projectsMap.entries())
      .map(([title, count]) => ({
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title,
        count,
      }))
      .sort((a, b) => b.count - a.count),
  };
}
