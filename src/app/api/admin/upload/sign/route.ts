import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isResponse } from '@/lib/auth/admin-auth';
import { createSignedUploadPayload } from '@/lib/upload/cloudinary';
import { z } from 'zod';

/**
 * POST /api/admin/upload/sign
 *
 * Client Cloudinary'ga to'g'ridan-to'g'ri yuklaydi.
 * Bu endpoint faqat signature yaratib beradi — real fayl bu serverdan o'tmaydi.
 * Bu katta fayllar uchun tezroq va arzonroq.
 */

const bodySchema = z.object({
  folder: z.string().optional().default('salomcity/apartments'),
  publicIdPrefix: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await requireAdmin(req);
  if (isResponse(session)) return session;

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Noto\u2018g\u2018ri parametrlar', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const payload = createSignedUploadPayload(
      parsed.data.folder,
      parsed.data.publicIdPrefix,
    );

    return NextResponse.json(payload);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[upload/sign]', e);
    return NextResponse.json(
      { error: (e as Error).message || 'Server xatosi' },
      { status: 500 },
    );
  }
}
