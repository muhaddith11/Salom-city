'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DEFAULT_FILTER, FilterState } from './types';

/**
 * URL bilan sinxronlashgan filter state.
 *
 * Afzalliklari:
 *  - Foydalanuvchi URL'ni share qilishi mumkin (filter bilan)
 *  - Browser back/forward ishlaydi
 *  - Refresh qilganda holat yo'qolmaydi
 *
 * Ishlatish:
 *   const { filter, setFilter, clearFilter } = useFilterState();
 *   setFilter({ rooms: [2, 3], priceMax: 100000 });
 */

const KEYS = {
  rooms: 'rooms',
  projects: 'p',
  status: 's',
  priceMin: 'pmin',
  priceMax: 'pmax',
  areaMin: 'amin',
  areaMax: 'amax',
  floorMin: 'fmin',
  floorMax: 'fmax',
  sort: 'sort',
} as const;

export function useFilterState(): {
  filter: FilterState;
  setFilter: (patch: Partial<FilterState>) => void;
  clearFilter: () => void;
  replaceFilter: (next: FilterState) => void;
} {
  const router = useRouter();
  const params = useSearchParams();

  const filter = useMemo<FilterState>(() => {
    const parseNums = (key: string): number[] =>
      params
        ?.get(key)
        ?.split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n)) ?? [];

    const parseStrs = (key: string): string[] =>
      params
        ?.get(key)
        ?.split(',')
        .map((s) => s.trim())
        .filter(Boolean) ?? [];

    const parseNum = (key: string): number | undefined => {
      const v = params?.get(key);
      if (!v) return undefined;
      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    };

    const statusRaw = parseStrs(KEYS.status);
    const validStatus = statusRaw.filter((s): s is 'available' | 'reserved' | 'sold' =>
      s === 'available' || s === 'reserved' || s === 'sold',
    );

    const sortRaw = params?.get(KEYS.sort);
    const validSort: FilterState['sortBy'] =
      sortRaw === 'price-asc' ||
      sortRaw === 'price-desc' ||
      sortRaw === 'area-asc' ||
      sortRaw === 'area-desc' ||
      sortRaw === 'newest'
        ? sortRaw
        : DEFAULT_FILTER.sortBy;

    return {
      rooms: parseNums(KEYS.rooms),
      projects: parseStrs(KEYS.projects),
      status: validStatus.length > 0 ? validStatus : DEFAULT_FILTER.status,
      priceMin: parseNum(KEYS.priceMin),
      priceMax: parseNum(KEYS.priceMax),
      areaMin: parseNum(KEYS.areaMin),
      areaMax: parseNum(KEYS.areaMax),
      floorMin: parseNum(KEYS.floorMin),
      floorMax: parseNum(KEYS.floorMax),
      sortBy: validSort,
    };
  }, [params]);

  const writeToUrl = useCallback(
    (next: FilterState) => {
      const sp = new URLSearchParams();

      if (next.rooms.length > 0) sp.set(KEYS.rooms, next.rooms.join(','));
      if (next.projects.length > 0) sp.set(KEYS.projects, next.projects.join(','));

      // Status: default ('available') bo'lsa URL'ga yozilmasin
      if (
        next.status.length !== DEFAULT_FILTER.status.length ||
        !next.status.every((s) => DEFAULT_FILTER.status.includes(s))
      ) {
        sp.set(KEYS.status, next.status.join(','));
      }

      if (next.priceMin !== undefined) sp.set(KEYS.priceMin, String(next.priceMin));
      if (next.priceMax !== undefined) sp.set(KEYS.priceMax, String(next.priceMax));
      if (next.areaMin !== undefined) sp.set(KEYS.areaMin, String(next.areaMin));
      if (next.areaMax !== undefined) sp.set(KEYS.areaMax, String(next.areaMax));
      if (next.floorMin !== undefined) sp.set(KEYS.floorMin, String(next.floorMin));
      if (next.floorMax !== undefined) sp.set(KEYS.floorMax, String(next.floorMax));

      if (next.sortBy !== DEFAULT_FILTER.sortBy) sp.set(KEYS.sort, next.sortBy);

      const qs = sp.toString();
      const url = qs ? `?${qs}` : '';
      router.replace(url, { scroll: false });
    },
    [router],
  );

  const setFilter = useCallback(
    (patch: Partial<FilterState>) => {
      writeToUrl({ ...filter, ...patch });
    },
    [filter, writeToUrl],
  );

  const replaceFilter = useCallback(
    (next: FilterState) => {
      writeToUrl(next);
    },
    [writeToUrl],
  );

  const clearFilter = useCallback(() => {
    writeToUrl(DEFAULT_FILTER);
  }, [writeToUrl]);

  return { filter, setFilter, clearFilter, replaceFilter };
}
