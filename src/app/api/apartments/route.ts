import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { apartmentListQuerySchema } from '@/lib/db/apartment-schemas';
import type { Prisma } from '@prisma/client';

/**
 * GET /api/apartments
 *
 * Public endpoint — sayt xonadonlar ro'yxatini oladi.
 * Faqat `isPublished = true` bo'lganlar qaytariladi.
 *
 * Filterlar:
 *   ?project=Mavarounnahr&rooms=3&minArea=60&maxArea=100
 *   &minPrice=50000&maxPrice=120000&available=true
 *   &limit=20&offset=0
 */

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const params = Object.fromEntries(searchParams.entries());
    const parsed = apartmentListQuerySchema.safeParse(params);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Filter parametrlari noto\u2018g\u2018ri', issues: parsed.error.issues },
        { status: 400 },
      );
    }
    const q = parsed.data;

    const where: Prisma.ApartmentWhereInput = {
      isPublished: true,
    };
    if (q.project) where.project = { contains: q.project, mode: 'insensitive' };
    if (q.status) where.status = q.status;
    if (q.available) where.status = 'AVAILABLE';
    if (q.rooms) where.rooms = q.rooms;
    if (q.minArea !== undefined || q.maxArea !== undefined) {
      where.area = {};
      if (q.minArea !== undefined) where.area.gte = q.minArea;
      if (q.maxArea !== undefined) where.area.lte = q.maxArea;
    }
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      where.price = {};
      if (q.minPrice !== undefined) where.price.gte = q.minPrice;
      if (q.maxPrice !== undefined) where.price.lte = q.maxPrice;
    }

    const [items, total] = await Promise.all([
      prisma.apartment.findMany({
        where,
        include: {
          images: { orderBy: { sortOrder: 'asc' } },
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        take: q.limit,
        skip: q.offset,
      }),
      prisma.apartment.count({ where }),
    ]);

    return NextResponse.json({
      items,
      total,
      limit: q.limit,
      offset: q.offset,
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[GET /api/apartments]', e);
    return NextResponse.json(
      { error: 'Server xatosi' },
      { status: 500 },
    );
  }
}
