import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth/options';

/**
 * NextAuth v4 catch-all route.
 * Quyidagi endpoint'lar avtomatik yaratiladi:
 *   /api/auth/signin
 *   /api/auth/signout
 *   /api/auth/callback/credentials
 *   /api/auth/session
 *   /api/auth/csrf
 *   /api/auth/providers
 */

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
