import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

/**
 * GET /api/apartments/[id]
 *
 * Public endpoint — bitta xonadon to'liq ma'lumotini qaytaradi.
 * ApartmentModal shu endpoint'dan ma'lumot oladi.
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const apartment = await prisma.apartment.findFirst({
      where: { id, isPublished: true },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!apartment) {
      return NextResponse.json(
        { error: 'Xonadon topilmadi' },
        { status: 404 },
      );
    }

    return NextResponse.json(apartment);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[GET /api/apartments/:id]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}
