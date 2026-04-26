import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { apartmentCreateSchema } from '@/lib/db/apartment-schemas';
import { requireAdmin, isResponse } from '@/lib/auth/admin-auth';
import { Prisma } from '@prisma/client';

/**
 * GET  /api/admin/apartments      \u2014 barcha xonadonlar (draft'lar ham)
 * POST /api/admin/apartments      \u2014 yangi xonadon yaratish
 */

export async function GET(req: NextRequest) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const items = await prisma.apartment.findMany({
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { leads: true } },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json({ items, total: items.length });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[admin apartments GET]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const body = await req.json();
    const parsed = apartmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validatsiya xatosi', issues: parsed.error.issues },
        { status: 400 },
      );
    }
    const data = parsed.data;

    // pricePerSqm ni avtomatik hisoblab, yo'q bo'lsa to'ldiramiz
    const pricePerSqm =
      data.pricePerSqm ??
      (data.price ? Math.round(data.price / data.area) : undefined);

    const { images, roomsDetail, ...apartmentData } = data;

    const created = await prisma.apartment.create({
      data: {
        ...apartmentData,
        pricePerSqm,
        roomsDetail: roomsDetail as unknown as Prisma.InputJsonValue,
        images: {
          create: images.map((img, i) => ({
            src: img.src,
            thumb: img.thumb,
            alt: img.alt,
            sortOrder: img.sortOrder ?? i,
          })),
        },
      },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      return NextResponse.json(
        { error: 'Shu kodli xonadon allaqachon mavjud' },
        { status: 409 },
      );
    }
    // eslint-disable-next-line no-console
    console.error('[admin apartments POST]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}
