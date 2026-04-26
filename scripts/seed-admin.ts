/**
 * Birinchi admin'ni yaratish skripti.
 *
 * Ishlatish:
 *   1. .env.local'da INIT_ADMIN_EMAIL va INIT_ADMIN_PASSWORD ni o'rnating
 *   2. npx tsx scripts/seed-admin.ts
 *
 * Agar shu email'dagi user mavjud bo'lsa — xatolik chiqaradi.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function main() {
  const email = process.env.INIT_ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.INIT_ADMIN_PASSWORD;
  const name = process.env.INIT_ADMIN_NAME ?? 'Admin';

  if (!email || !password) {
    console.error(
      '\u274c XATO: INIT_ADMIN_EMAIL va INIT_ADMIN_PASSWORD env variables sozlanmagan.',
    );
    console.error('');
    console.error('Iltimos, .env.local faylga qo\u2018shing:');
    console.error('  INIT_ADMIN_EMAIL="admin@salomcity.uz"');
    console.error('  INIT_ADMIN_PASSWORD="sizning-kuchli-parolingiz"');
    console.error('  INIT_ADMIN_NAME="Admin ismi"  # ixtiyoriy');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('\u274c XATO: Parol kamida 8 belgi bo\u2018lishi kerak.');
    process.exit(1);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('\u274c XATO: Email format noto\u2018g\u2018ri.');
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.error(`\u274c XATO: "${email}" email'idagi user allaqachon mavjud.`);
      console.error('Agar parolni o\u2018zgartirmoqchi bo\u2018lsangiz, reset-password skriptidan foydalaning.');
      process.exit(1);
    }

    console.log('\u23f3 Parol xesh qilinmoqda...');
    const passwordHash = await bcrypt.hash(password, 12);

    console.log('\u23f3 User yaratilmoqda...');
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: 'ADMIN',
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    console.log('');
    console.log('\u2705 Admin user muvaffaqiyatli yaratildi!');
    console.log('');
    console.log('\ud83d\udccb Ma\u2019lumotlar:');
    console.log(`   ID:    ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Ism:   ${user.name}`);
    console.log(`   Rol:   ${user.role}`);
    console.log('');
    console.log('\ud83d\udd10 Endi quyidagi manzildan kirish mumkin:');
    console.log('   /admin/login');
    console.log('');
    console.log(
      '\u26a0\ufe0f  Xavfsizlik uchun: .env.local dagi INIT_ADMIN_PASSWORD ni',
    );
    console.log('   seed tugagach, o\u2018chirib tashlang.');
  } catch (e) {
    console.error('\u274c Xatolik yuz berdi:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
