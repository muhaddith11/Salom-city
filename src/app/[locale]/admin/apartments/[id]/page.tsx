'use client';

import { use, useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  ApartmentForm,
  ApartmentFormValues,
  emptyFormValues,
} from '@/components/admin/ApartmentForm';

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default function EditApartmentPage({ params }: EditPageProps) {
  const { id } = use(params);
  const [initial, setInitial] = useState<ApartmentFormValues | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/apartments/${id}`);
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        if (!res.ok) throw new Error('Yuklab bo\u2018lmadi');
        const a = await res.json();
        if (cancelled) return;

        setInitial({
          ...emptyFormValues,
          code: a.code,
          name: a.name,
          project: a.project,
          building: a.building ?? '',
          floor: a.floor?.toString() ?? '',
          rooms: a.rooms.toString(),
          area: a.area.toString(),
          price: a.price?.toString() ?? '',
          pricePerSqm: a.pricePerSqm?.toString() ?? '',
          status: a.status,
          description: a.description ?? '',
          floorPlanUrl: a.floorPlanUrl,
          floorPlanAlt: a.floorPlanAlt ?? '',
          model3dUrl: a.model3dUrl ?? '',
          model3dPoster: a.model3dPoster ?? '',
          roomsDetail:
            (a.roomsDetail as Array<{ name: string; area: number }> | null)?.map(
              (r) => ({ name: r.name, area: r.area.toString() }),
            ) ?? [],
          features: a.features ?? [],
          images: (a.images ?? []).map(
            (img: { src: string; thumb: string | null; alt: string }) => ({
              src: img.src,
              thumb: img.thumb ?? '',
              alt: img.alt,
            }),
          ),
          isPublished: a.isPublished,
          sortOrder: (a.sortOrder ?? 0).toString(),
        });
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (notFound) {
    return (
      <AdminLayout title="Topilmadi">
        <div style={{ padding: 40, textAlign: 'center', color: '#5c6b65' }}>
          Xonadon topilmadi yoki o\u2018chirilgan.
        </div>
      </AdminLayout>
    );
  }

  if (!initial) {
    return (
      <AdminLayout title="Tahrirlash">
        <div style={{ padding: 40, textAlign: 'center', color: '#5c6b65' }}>
          Yuklanmoqda\u2026
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`Tahrirlash: ${initial.code}`}>
      <ApartmentForm initial={initial} apartmentId={id} />
    </AdminLayout>
  );
}
