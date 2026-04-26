'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ApartmentModal, Apartment } from '@/components/apartment';

/**
 * Xonadonlar ro'yxati.
 *
 * `/api/apartments?available=true&limit=6` endpoint'dan xonadonlarni oladi
 * va kartochka bosilganda ApartmentModal ni ochadi.
 *
 * Agar API hali bo'sh bo'lsa, fallback statik ro'yxat ko'rsatiladi.
 */

interface DbApartment {
  id: string;
  code: string;
  name: string;
  project: string;
  area: number;
  rooms: number;
  floor: number | null;
  price: number | null;
  pricePerSqm: number | null;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  description: string | null;
  floorPlanUrl: string;
  floorPlanAlt: string | null;
  model3dUrl: string | null;
  model3dPoster: string | null;
  roomsDetail: Array<{ name: string; area: number }> | null;
  features: string[];
  images: Array<{ src: string; thumb: string | null; alt: string }>;
  building: string | null;
}

function dbToApartment(a: DbApartment): Apartment {
  return {
    id: a.id,
    code: a.code,
    name: a.name,
    project: a.project,
    building: a.building ?? undefined,
    floor: a.floor ?? undefined,
    area: a.area,
    rooms: a.rooms,
    price: a.price ?? undefined,
    pricePerSqm: a.pricePerSqm ?? undefined,
    status: a.status.toLowerCase() as 'available' | 'reserved' | 'sold',
    description: a.description ?? undefined,
    gallery: a.images.map((i) => ({
      src: i.src,
      thumb: i.thumb ?? undefined,
      alt: i.alt,
    })),
    floorPlan: {
      src: a.floorPlanUrl,
      alt: a.floorPlanAlt ?? a.name,
    },
    model3d: a.model3dUrl
      ? { src: a.model3dUrl, poster: a.model3dPoster ?? undefined }
      : undefined,
    rooms_detail: a.roomsDetail ?? undefined,
    features: a.features.length > 0 ? a.features : undefined,
  };
}

export function Flats() {
  const [items, setItems] = useState<Apartment[] | null>(null);
  const [selected, setSelected] = useState<Apartment | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/apartments?limit=6');
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (cancelled) return;
        const mapped = (data.items as DbApartment[]).map(dbToApartment);
        setItems(mapped);
      } catch {
        if (cancelled) return;
        setItems([]); // bo'sh, fallback
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const t = useTranslations('flats');

  return (
    <section
      id="flats"
      className="relative py-24 lg:py-32 scroll-mt-20"
      style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #f7f5ef 40%, #ecfdf5 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-xs lg:text-sm uppercase tracking-[0.25em] font-medium text-[var(--color-brand-800)]">
            {t('eyebrow')}
          </span>
          <h2 className="font-display text-4xl lg:text-6xl text-[var(--color-ink-900)] mt-4 tracking-[-0.02em] text-balance">
            {t('headline')}
          </h2>
          <p className="mt-5 text-[var(--color-ink-600)] text-lg leading-relaxed">
            {t('subtitle')}
          </p>
        </div>

        {items === null ? (
          <SkeletonGrid />
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((apt) => (
              <FlatCard
                key={apt.id}
                apt={apt}
                onClick={() => setSelected(apt)}
              />
            ))}
          </div>
        )}
      </div>

      <ApartmentModal
        apartment={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}

function FlatCard({
  apt,
  onClick,
}: {
  apt: Apartment;
  onClick: () => void;
}) {
  const t = useTranslations('flats');
  const thumbnail = apt.gallery[0]?.src ?? apt.floorPlan.src;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col text-left bg-[var(--color-ink-50)] rounded-2xl overflow-hidden border border-[var(--color-brand-800)]/8 hover:border-[var(--color-brand-800)]/25 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[var(--color-brand-800)]/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-ink-200)]">
        <Image
          src={thumbnail}
          alt={apt.gallery[0]?.alt ?? apt.name}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute top-4 left-4 inline-flex items-center justify-center px-3 py-1 rounded-md bg-[var(--color-brand-800)] text-[var(--color-ink-50)] font-display text-sm tracking-wider">
          {apt.code}
        </span>
      </div>
      <div className="p-5 lg:p-6 flex flex-col flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl lg:text-2xl text-[var(--color-ink-900)] tracking-[-0.01em]">
            {apt.name}
          </h3>
        </div>
        <div className="flex items-center gap-3 mt-2 text-sm text-[var(--color-ink-600)]">
          <span>{apt.area} m\u00b2</span>
          <span className="w-1 h-1 rounded-full bg-[var(--color-ink-300)]" />
          <span>{apt.rooms} {t('rooms')}</span>
          {apt.floor !== undefined && (
            <>
              <span className="w-1 h-1 rounded-full bg-[var(--color-ink-300)]" />
              <span>{apt.floor}-{t('floor')}</span>
            </>
          )}
        </div>
        <div className="flex items-center justify-between mt-5 pt-5 border-t border-[var(--color-brand-800)]/8">
          {apt.price ? (
            <span className="font-display text-2xl text-[var(--color-ink-900)] tracking-[-0.02em]">
              ${apt.price.toLocaleString('en-US')}
            </span>
          ) : (
            <span className="font-display italic text-lg text-[var(--color-ink-700)]">
              {t('price_on_request')}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-brand-800)] group-hover:gap-2.5 transition-all">
            {t('detail_cta')}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse bg-[var(--color-ink-100)] rounded-2xl overflow-hidden border border-[var(--color-brand-800)]/8"
        >
          <div className="aspect-[4/3] bg-[var(--color-ink-200)]" />
          <div className="p-6 space-y-3">
            <div className="h-6 w-2/3 bg-[var(--color-ink-200)] rounded" />
            <div className="h-4 w-1/2 bg-[var(--color-ink-200)] rounded" />
            <div className="h-8 w-full bg-[var(--color-ink-200)] rounded mt-5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  const t = useTranslations('flats');
  return (
    <div className="text-center py-20 px-6 bg-white/70 rounded-2xl border border-dashed border-[var(--color-brand-800)]/20 backdrop-blur-sm">
      <div className="w-16 h-16 rounded-2xl bg-[var(--color-brand-100)] flex items-center justify-center mx-auto mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand-700)" strokeWidth="1.8">
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round"/>
          <polyline points="9,22 9,12 15,12 15,22" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <p className="font-display text-2xl text-[var(--color-ink-800)]">
        {t('empty_title')}
      </p>
      <p className="mt-3 text-[var(--color-ink-600)]">
        {t('empty_subtitle')}
      </p>
      <a
        href="tel:+998915057774"
        className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-[var(--color-ink-900)] text-[var(--color-ink-50)] rounded-xl text-sm font-semibold hover:bg-[var(--color-brand-800)] transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13 1 .37 1.97.7 2.91a2 2 0 01-.45 2.11L8.09 10.05a16 16 0 006 6l1.31-1.27a2 2 0 012.11-.45c.94.33 1.91.57 2.91.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {t('call_cta')}
      </a>
    </div>
  );
}
