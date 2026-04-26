import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isResponse } from '@/lib/auth/admin-auth';
import { destroyImage } from '@/lib/upload/cloudinary';
import { z } from 'zod';

/**
 * DELETE /api/admin/upload/destroy
 *
 * Cloudinary'dan rasmni o'chiradi (publicId bilan).
 * Admin token talab qilinadi.
 */

const bodySchema = z.object({
  publicId: z.string().min(1),
});

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'publicId majburiy' },
        { status: 400 },
      );
    }

    const success = await destroyImage(parsed.data.publicId);
    if (!success) {
      return NextResponse.json(
        { error: 'Cloudinary\u2018dan o\u2018chirib bo\u2018lmadi' },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[upload/destroy]', e);
    return NextResponse.json(
      { error: (e as Error).message || 'Server xatosi' },
      { status: 500 },
    );
  }
}
