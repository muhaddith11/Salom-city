'use client';

import { useCallback, useEffect, useState } from 'react';
import { Apartment } from '@/components/apartment/types';

const STORAGE_KEY = 'salomcity:compare';
const MAX_COMPARE = 3;

/**
 * Compare (taqqoslash) ro'yxati uchun hook.
 * localStorage'da saqlanadi — sahifa yangilansa ham yo'qolmaydi.
 *
 * Eslatma: Artefaktlar muhitida localStorage'dan foydalanmaydi.
 * Real Next.js muhitida to'liq ishlaydi.
 */

export function useCompare() {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // localStorage'dan yuklash (faqat client)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setIds(parsed.slice(0, MAX_COMPARE));
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // Har o'zgarganda saqlash
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // ignore (quota, SSR, etc.)
    }
  }, [ids, hydrated]);

  const add = useCallback((id: string) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev;
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }, []);

  const remove = useCallback((id: string) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const isInCompare = useCallback((id: string) => ids.includes(id), [ids]);

  const isFull = ids.length >= MAX_COMPARE;

  return { ids, add, remove, toggle, clear, isInCompare, isFull, max: MAX_COMPARE };
}

/**
 * IDlar ro'yxati va barcha xonadonlar ichidan tanlanganlarni chiqaradi.
 */
export function getComparedApartments(
  ids: string[],
  all: Apartment[],
): Apartment[] {
  return ids
    .map((id) => all.find((a) => a.id === id))
    .filter((a): a is Apartment => Boolean(a));
}
