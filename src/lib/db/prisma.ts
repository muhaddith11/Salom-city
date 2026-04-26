import { PrismaClient } from '@prisma/client';

/**
 * Next.js'da hot-reload vaqtida har safar PrismaClient
 * yaratilmasligi uchun global singleton ishlatamiz.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
