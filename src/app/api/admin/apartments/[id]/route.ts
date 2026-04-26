import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { apartmentUpdateSchema } from '@/lib/db/apartment-schemas';
import { requireAdmin, isResponse } from '@/lib/auth/admin-auth';
import { Prisma } from '@prisma/client';

/**
 * GET    /api/admin/apartments/[id]    \u2014 bitta xonadon (tahrirlash uchun)
 * PATCH  /api/admin/apartments/[id]    \u2014 qisman yangilash
 * DELETE /api/admin/apartments/[id]    \u2014 o'chirish
 */

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const { id } = await params;
    const apartment = await prisma.apartment.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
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
    console.error('[admin apartment GET]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = apartmentUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validatsiya xatosi', issues: parsed.error.issues },
        { status: 400 },
      );
    }
    const data = parsed.data;

    const { images, roomsDetail, ...apartmentData } = data;

    // Auto-calc pricePerSqm agar price o'zgargan va pricePerSqm berilmagan bo'lsa
    let pricePerSqm = apartmentData.pricePerSqm;
    if (
      pricePerSqm === undefined &&
      apartmentData.price !== undefined &&
      apartmentData.area !== undefined
    ) {
      pricePerSqm = Math.round(apartmentData.price / apartmentData.area);
    }

    // Rasmlar yuborilgan bo'lsa, eski rasmlarni o'chirib qayta yaratamiz.
    // (Soddalik uchun \u2014 complex diff o'rniga full replace)
    const updated = await prisma.$transaction(async (tx) => {
      if (images !== undefined) {
        await tx.apartmentImage.deleteMany({ where: { apartmentId: id } });
      }
      return tx.apartment.update({
        where: { id },
        data: {
          ...apartmentData,
          ...(pricePerSqm !== undefined ? { pricePerSqm } : {}),
          ...(roomsDetail !== undefined
            ? { roomsDetail: roomsDetail as unknown as Prisma.InputJsonValue }
            : {}),
          ...(images !== undefined
            ? {
                images: {
                  create: images.map((img, i) => ({
                    src: img.src,
                    thumb: img.thumb,
                    alt: img.alt,
                    sortOrder: img.sortOrder ?? i,
                  })),
                },
              }
            : {}),
        },
        include: { images: { orderBy: { sortOrder: 'asc' } } },
      });
    });

    return NextResponse.json(updated);
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2025'
    ) {
      return NextResponse.json(
        { error: 'Xonadon topilmadi' },
        { status: 404 },
      );
    }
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
    console.error('[admin apartment PATCH]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const { id } = await params;
    await prisma.apartment.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2025'
    ) {
      return NextResponse.json(
        { error: 'Xonadon topilmadi' },
        { status: 404 },
      );
    }
    // eslint-disable-next-line no-console
    console.error('[admin apartment DELETE]', e);
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 });
  }
}
