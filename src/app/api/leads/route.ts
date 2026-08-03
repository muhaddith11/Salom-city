import { NextRequest, NextResponse } from 'next/server';
import { createCrmProvider, createLeadSafe } from '@/lib/crm';
import { prisma } from '@/lib/db/prisma';
import { ApartmentLeadPayload } from '@/components/apartment/types';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

/**
 * POST /api/leads
 *
 * Xonadon modal formadan keladigan lead'ni qabul qiladi:
 *   1. Rate-limit + honeypot bilan spam/botlarni to'sadi
 *   2. DB'ga saqlaydi (audit trail)
 *   3. CRM'ga yuboradi (Bitrix24 / AmoCRM)
 *   4. DB record'ini crmId bilan yangilaydi
 */

// Bir IP uchun 10 daqiqada ko'pi bilan 5 ta lead.
const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

export async function POST(req: NextRequest) {
  try {
    // --- Rate limit (IP asosida) ---
    const ip = getClientIp(req);
    const rl = rateLimit(`leads:${ip}`, RATE_LIMIT);
    if (!rl.success) {
      return NextResponse.json(
        {
          error:
            'Juda ko\u2018p so\u2018rov yuborildi. Iltimos, birozdan so\u2018ng qayta urinib ko\u2018ring.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(rl.retryAfterSec),
            'X-RateLimit-Limit': String(rl.limit),
            'X-RateLimit-Remaining': String(rl.remaining),
          },
        },
      );
    }

    const body = (await req.json()) as Partial<ApartmentLeadPayload> & {
      website?: string;
    };

    // --- Honeypot: botlar to'ldiradigan yashirin maydon ---
    // To'ldirilgan bo'lsa \u2014 spam. Botni ogohlantirmaslik uchun "muvaffaqiyat"
    // qaytaramiz, lekin hech narsa saqlamaymiz/CRM'ga yubormaymiz.
    if (body.website && body.website.trim() !== '') {
      return NextResponse.json({ ok: true, leadId: null }, { status: 201 });
    }

    if (!body.name || !body.phone) {
      return NextResponse.json(
        { error: 'name va phone majburiy' },
        { status: 400 },
      );
    }

    const digits = body.phone.replace(/\D/g, '');
    if (digits.length < 12) {
      return NextResponse.json(
        { error: 'Telefon raqami noto\u2018g\u2018ri' },
        { status: 400 },
      );
    }

    const url = new URL(req.url);
    const utm = {
      source: url.searchParams.get('utm_source') ?? undefined,
      medium: url.searchParams.get('utm_medium') ?? undefined,
      campaign: url.searchParams.get('utm_campaign') ?? undefined,
    };

    // 1) DB'ga saqlash (agar DB ulangan bo'lsa)
    let dbLead: { id: string } | null = null;
    try {
      dbLead = await prisma.lead.create({
        data: {
          name: body.name,
          phone: body.phone,
          message: body.message,
          project: body.project,
          apartmentCode: body.apartmentCode,
          apartmentId: body.apartmentId,
          source: 'website',
          utmSource: utm.source,
          utmMedium: utm.medium,
          utmCampaign: utm.campaign,
        },
        select: { id: true },
      });
    } catch (e) {
      // DB ulanmagan bo'lsa ham CRM'ga yuborishga urinamiz
      // eslint-disable-next-line no-console
      console.warn('[api/leads] DB yozib bo\u2018lmadi:', (e as Error).message);
    }

    // 2) CRM'ga yuborish
    const crm = createCrmProvider();
    const result = await createLeadSafe(
      crm,
      {
        name: body.name,
        phone: body.phone,
        message: body.message,
        project: body.project,
        source: 'website',
        apartmentType: body.apartmentCode,
        utm,
      },
      { retries: 2, retryDelayMs: 500 },
    );

    // 3) DB'da CRM ID'sini saqlash
    if (dbLead) {
      await prisma.lead
        .update({
          where: { id: dbLead.id },
          data: { crmId: result.id, crmProvider: result.provider },
        })
        .catch(() => undefined);
    }

    return NextResponse.json(
      {
        ok: true,
        leadId: result.id,
        provider: result.provider,
      },
      { status: 201 },
    );
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[api/leads]', e);
    return NextResponse.json(
      { error: 'Ichki server xatoligi. Keyinroq urinib ko\u2018ring.' },
      { status: 500 },
    );
  }
}
