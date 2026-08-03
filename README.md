# 🏗️ Salom City — Birlashtirilgan loyiha (FINAL)

Professional ko'chmas mulk sayti — **9 ta modulni birlashtirgan to'liq Next.js 15 loyihasi**.

## ✨ Xususiyatlari

| # | Modul | Tafsilot |
|---|-------|----------|
| 1 | **Next.js 15** | App Router, Tailwind v4, Server Components |
| 2 | **CRM integratsiyasi** | Bitrix24 + AmoCRM (env-tanlanadi) |
| 3 | **Apartment Modal** | Galereya + 2D zoom/pan + 3D viewer |
| 4 | **Admin CRUD** | Prisma + Zod + Next.js API routes |
| 5 | **Interactive Map** | Leaflet + OpenStreetMap, custom markers |
| 6 | **Filter + Compare** | URL-synced filter, localStorage compare |
| 7 | **Image Upload** | Cloudinary signed uploads |
| 8 | **Authentication** | NextAuth v4, bcrypt, brute-force himoya |
| 9 | **i18n** | next-intl, **uz / ru / en** URL prefix |

## 🚀 Ishga tushirish

```bash
# 1. Dependencies
npm install

# 2. Environment
cp .env.example .env.local
# DATABASE_URL, NEXTAUTH_SECRET, Cloudinary, CRM ni sozlang

# 3. Database (commit qilingan migratsiyalarni qo'llaydi)
npx prisma migrate dev
npx prisma generate

# 4. Birinchi admin
npm run seed:admin

# 5. Dev server
npm run dev
```

Sayt: `http://localhost:3000` → `/uz` ga redirect
Admin: `http://localhost:3000/uz/admin/login`

## 🌐 Tillar

| Til | URL |
|-----|-----|
| O'zbek (default) | `/uz`, `/uz/flats`, `/uz/map` |
| Rus | `/ru`, `/ru/flats`, `/ru/map` |
| Ingliz | `/en`, `/en/flats`, `/en/map` |

Browser `Accept-Language` orqali avtomatik til. Foydalanuvchi **LanguageSwitcher** orqali o'zgartirishi mumkin.

## 📁 Asosiy struktura

```
salomcity/
├── prisma/schema.prisma          # User + Apartment + Project + Lead
├── public/assets/                # Rasmlar, SW
├── scripts/                      # seed-admin, reset-password
├── src/
│   ├── messages/                 # uz.json, ru.json, en.json
│   ├── lib/
│   │   ├── auth/ crm/ db/ filters/
│   │   ├── i18n/ map/ upload/
│   ├── components/
│   │   ├── admin/ apartment/ auth/
│   │   ├── compare/ filters/ i18n/
│   │   ├── map/ navigation/ sections/
│   │   ├── ui/ upload/
│   └── app/
│       ├── layout.tsx            # Minimal root
│       ├── api/                  # auth, apartments, admin
│       └── [locale]/             # Barcha sahifalar
│           ├── page.tsx, flats, map, projects, not-found
│           └── admin/ (layout + login + apartments)
├── middleware.ts                 # next-intl + next-auth
├── next.config.ts
└── .env.example
```

## 📡 API

### Public
- `GET /api/apartments` — ro'yxat (filter bilan)
- `GET /api/apartments/[id]` — bitta xonadon
- `POST /api/leads` — lead → DB + CRM

### Admin (role-based)
- `/api/admin/apartments` — CRUD
- `/api/admin/upload/sign` — Cloudinary signature
- `/api/admin/upload/destroy` — rasm o'chirish

## 🔐 Xavfsizlik

- bcrypt 12 rounds, timing-safe verification
- JWT NEXTAUTH_SECRET bilan imzolanadi
- Brute-force: 5 urinish → 15 daq blok
- CSRF (NextAuth avtomatik)
- Cloudinary API secret faqat serverda
- Admin API `requireAdmin()` bilan himoyalangan
- Middleware `/admin/*` ni tekshiradi
- Zod input validatsiyasi
- Security headers (next.config.ts)

## 🚢 Deploy

### Vercel (tavsiya)

```bash
vercel --prod
```

Dashboard → Environment Variables ga `.env.example` dagi hammasini kiriting.

> **Migratsiya:** production DB'ga schema'ni qo'llash uchun deploy paytida
> `npm run db:deploy` (`prisma migrate deploy`) ishga tushiring. Bu
> `prisma/migrations/` dagi commit qilingan migratsiyalarni idempotent tarzda
> qo'llaydi. Vercel'da buni Build Command'ga qo'shish mumkin:
> `prisma migrate deploy && prisma generate && next build`.
>
> Agar DB allaqachon `db push` bilan yaratilgan bo'lsa, birinchi marta
> baseline qiling: `npx prisma migrate resolve --applied 0_init`.

### O'z VPS

```bash
npm run db:deploy      # migratsiyalarni qo'llash
npm run build
pm2 start npm --name salomcity -- start
# Nginx reverse proxy + certbot HTTPS
```

## 🧪 Birinchi admin

`.env.local`:
```bash
INIT_ADMIN_EMAIL="admin@salomcity.uz"
INIT_ADMIN_PASSWORD="kuchli-parol-123!"
```

```bash
npm run seed:admin
```

So'ng `INIT_ADMIN_PASSWORD` ni `.env.local` dan o'chirib tashlang.

## 🎯 Keyingi yaxshilanishlar

Loyiha production-ready, lekin kelajakda qo'shish mumkin:

- [ ] Analytics (GA4 / Yandex Metrika)
- [ ] Marker clustering
- [ ] Email notifications (SMTP)
- [ ] 2FA admin uchun
- [ ] Admin panel i18n
- [ ] PDF export
- [ ] Cloudinary orphan cleanup cron

## ✅ Production checklist

- [x] TypeScript strict — 0 xato
- [x] Prisma schema toza
- [x] 3 til tarjimalari
- [x] Auth himoyasi
- [x] CRM integratsiya
- [x] Image upload
- [x] Middleware sozlangan
- [ ] `.env.local` to'ldirilgan
- [ ] Production DB (PostgreSQL)
- [ ] Cloudinary hisob
- [ ] CRM provider sozlangan
- [ ] Domen + HTTPS

---

**Loyiha 100% tayyor!** 🎉 Production deploy'ga yo'l ochiq.

Savollar bo'lsa yoki yordam kerak bo'lsa — yozing!
