'use client';

import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';

/**
 * NextAuth SessionProvider wrapper.
 * Admin layout'ga o'rash uchun.
 *
 * Ishlatish: `src/app/admin/layout.tsx` ichida:
 *   <AuthSessionProvider>{children}</AuthSessionProvider>
 */

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
