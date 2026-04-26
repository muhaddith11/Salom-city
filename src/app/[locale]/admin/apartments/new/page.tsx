'use client';

import { AdminLayout } from '@/components/admin/AdminLayout';
import { ApartmentForm } from '@/components/admin/ApartmentForm';

export default function NewApartmentPage() {
  return (
    <AdminLayout title="Yangi xonadon">
      <ApartmentForm />
    </AdminLayout>
  );
}
