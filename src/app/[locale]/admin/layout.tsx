import { AuthSessionProvider } from '@/components/auth/AuthSessionProvider';

/**
 * Admin sahifalar uchun layout.
 *
 * NextAuth'ning useSession() hook'i ishlashi uchun SessionProvider kerak.
 * Bu layout barcha /admin/* sahifalarga qo'llaniladi.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthSessionProvider>{children}</AuthSessionProvider>;
}
