/**
 * Foydalanuvchi parolini o'zgartirish skripti.
 *
 * Ishlatish:
 *   RESET_EMAIL="admin@salomcity.uz" RESET_PASSWORD="yangi-parol" npx tsx scripts/reset-password.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function main() {
  const email = process.env.RESET_EMAIL?.toLowerCase().trim();
  const password = process.env.RESET_PASSWORD;

  if (!email || !password) {
    console.error('\u274c XATO: RESET_EMAIL va RESET_PASSWORD kerak.');
    console.error('');
    console.error('Misol:');
    console.error('  RESET_EMAIL="admin@salomcity.uz" RESET_PASSWORD="yangi-parol" npx tsx scripts/reset-password.ts');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('\u274c XATO: Parol kamida 8 belgi bo\u2018lishi kerak.');
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.error(`\u274c XATO: "${email}" topilmadi.`);
      process.exit(1);
    }

    console.log('\u23f3 Parol xesh qilinmoqda...');
    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    console.log(`\u2705 "${email}" uchun parol muvaffaqiyatli yangilandi.`);
    console.log('\u2705 Akkaunt bloki ham olib tashlandi.');
  } catch (e) {
    console.error('\u274c Xatolik:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
