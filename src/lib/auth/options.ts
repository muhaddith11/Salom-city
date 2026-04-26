import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/db/prisma';
import { verifyPassword } from './password';

/**
 * NextAuth v4 konfiguratsiyasi.
 *
 * - Email + password bilan kirish
 * - JWT strategy (database session emas) \u2014 stateless, scalable
 * - Brute force himoyasi: 5 marta noto'g'ri parol \u2192 15 daqiqa bloklangan
 * - Role-based \u2014 `ADMIN | EDITOR | VIEWER`
 */

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Email va parol',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Parol', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email va parol kiritish kerak');
        }

        const email = credentials.email.toLowerCase().trim();
        const user = await prisma.user.findUnique({
          where: { email },
        });

        // Timing attack'ni oldini olish uchun har doim bir xil vaqt sarflaymiz.
        // Foydalanuvchi topilmasa ham verifyPassword'ni dummy hash bilan chaqiramiz.
        if (!user) {
          await verifyPassword(
            credentials.password,
            '$2a$12$dummyhashfortiminga.dummyhashfortiminga.dummyhashforti',
          );
          throw new Error('Email yoki parol noto\u2018g\u2018ri');
        }

        // Akkaunt bloklanganmi
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          const minutes = Math.ceil(
            (user.lockedUntil.getTime() - Date.now()) / 60000,
          );
          throw new Error(
            `Akkaunt vaqtincha bloklangan. Iltimos, ${minutes} daqiqadan so\u2018ng urinib ko\u2018ring.`,
          );
        }

        if (!user.isActive) {
          throw new Error('Akkaunt faol emas. Administrator bilan bog\u2018laning.');
        }

        const isValid = await verifyPassword(
          credentials.password,
          user.passwordHash,
        );

        if (!isValid) {
          // Muvaffaqiyatsiz urinish \u2014 counter'ni oshiramiz
          const newFailedAttempts = user.failedAttempts + 1;
          const shouldLock = newFailedAttempts >= MAX_FAILED_ATTEMPTS;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedAttempts: newFailedAttempts,
              lockedUntil: shouldLock
                ? new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000)
                : null,
            },
          });

          if (shouldLock) {
            throw new Error(
              `Juda ko\u2018p muvaffaqiyatsiz urinish. Akkaunt ${LOCK_DURATION_MINUTES} daqiqaga bloklandi.`,
            );
          }

          throw new Error('Email yoki parol noto\u2018g\u2018ri');
        }

        // Muvaffaqiyatli kirish \u2014 counter'ni reset qilamiz
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
        };
      },
    }),
  ],

  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 soat
  },

  jwt: {
    maxAge: 24 * 60 * 60,
  },

  pages: {
    signIn: '/admin/login',
    error: '/admin/login', // Xatoliklar ham login sahifada ko'rsatiladi
  },

  callbacks: {
    async jwt({ token, user }) {
      // Birinchi marta kirishda — user ma'lumotlarini token'ga yozamiz
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.role = (user as { role?: string }).role ?? 'ADMIN';
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },

  // Events \u2014 audit log uchun kelajakda ishlatish mumkin
  events: {
    async signIn({ user }) {
      // eslint-disable-next-line no-console
      console.log(`[auth] signIn: ${user.email}`);
    },
    async signOut({ token }) {
      // eslint-disable-next-line no-console
      console.log(`[auth] signOut: ${token.email}`);
    },
  },

  secret: process.env.NEXTAUTH_SECRET,

  // Production'da debug o'chirilgan bo'ladi
  debug: process.env.NODE_ENV === 'development',
};
