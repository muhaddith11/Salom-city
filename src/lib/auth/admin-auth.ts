import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './options';

/**
 * Admin ekanini tekshiradi — NextAuth session orqali.
 *
 * Bu avvalgi `ADMIN_TOKEN` cookie'ga asoslangan versiyani almashtiradi.
 * API route'larda ishlatiladi.
 */

export interface AdminSession {
  userId: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER';
}

export async function requireAdmin(
  _req: NextRequest,
  opts?: { minRole?: 'ADMIN' | 'EDITOR' | 'VIEWER' },
): Promise<AdminSession | NextResponse> {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json(
      { error: 'Tizimga kirish kerak' },
      { status: 401 },
    );
  }

  const role = (session.user.role ?? 'VIEWER') as AdminSession['role'];
  const minRole = opts?.minRole ?? 'VIEWER';

  // Role hierarchy: ADMIN > EDITOR > VIEWER
  const roleRank: Record<string, number> = {
    ADMIN: 3,
    EDITOR: 2,
    VIEWER: 1,
  };

  if (roleRank[role] < roleRank[minRole]) {
    return NextResponse.json(
      { error: `Ruxsat berilmagan. Kerakli rol: ${minRole}` },
      { status: 403 },
    );
  }

  return {
    userId: session.user.id,
    email: session.user.email ?? '',
    role,
  };
}

/** Response ekanligini tekshirish uchun helper */
export function isResponse(x: unknown): x is NextResponse {
  return x instanceof NextResponse;
}

/**
 * Server Component'larda (page.tsx) session'ni olish uchun helper.
 * Agar kirilmagan bo'lsa, /admin/login ga redirect qilinadi.
 */
export async function getAdminSession() {
  const session = await getServerSession(authOptions);
  return session;
}
