import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin-auth';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: {
        id: true,
        name: true,
        phone: true,
        message: true,
        project: true,
        apartmentCode: true,
        source: true,
        crmId: true,
        crmProvider: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ leads });
  } catch (e) {
    console.error('[admin/leads] GET error:', e);
    return NextResponse.json({ error: 'Server xatoligi' }, { status: 500 });
  }
}
