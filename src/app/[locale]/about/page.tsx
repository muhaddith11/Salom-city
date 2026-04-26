import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Biz haqimizda — Salom City Development",
    description: "Salom City Development — Farg'ona vodiysidagi zamonaviy ko'chmas mulk kompaniyasi. 2022 yildan buyon premium xonadonlar qurilishi.",
  };
}

const stats = [
  { value: '2022', label: 'Yildan beri bozorda' },
  { value: '3+', label: 'Loyiha bosqichi' },
  { value: '45k+', label: 'm² qurilgan maydon' },
  { value: '95%', label: 'Mijozlar mamnuniyati' },
];

const team = [
  { name: 'Bosh direktor', role: 'Loyiha rahbari', icon: '👔' },
  { name: 'Bosh arxitektor', role: 'Dizayn va loyihalash', icon: '📐' },
  { name: 'Qurilish menejeri', role: 'Qurilish nazorati', icon: '🏗️' },
  { name: 'Savdo bo\'limi', role: 'Mijozlar bilan ishlash', icon: '🤝' },
];

const values = [
  {
    icon: '🏆',
    title: 'Sifat',
    desc: 'Har bir kvadrat metrga alohida e\'tibor. Faqat sertifikatlangan materiallar va malakali ustalar.',
  },
  {
    icon: '🤝',
    title: 'Ishonch',
    desc: 'Shaffof bitimlar, aniq muddatlar va majburiyatlarga to\'liq rioya qilish.',
  },
  {
    icon: '💡',
    title: 'Innovatsiya',
    desc: 'Zamonaviy arxitektura, energiya tejamkor texnologiyalar va aqlli uy tizimlari.',
  },
  {
    icon: '🌿',
    title: 'Atrof-muhit',
    desc: 'Yashil hududlar, parklarning ko\'pligi — sog\'lom yashash muhiti uchun.',
  },
];

export default async function AboutPage() {
  const t = await getTranslations('about');

  return (
    <main className="pt-20">
      {/* Hero */}
      <section
        className="relative py-24 lg:py-36 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0c1814 0%, #065f46 60%, #047857 100%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        <div className="max-w-7xl mx-auto px-5 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Bosh sahifaga qaytish
            </Link>
            <p className="text-green-400 text-xs uppercase tracking-[0.3em] font-semibold mb-4">
              {t('eyebrow')}
            </p>
            <h1 className="text-white text-4xl lg:text-6xl font-bold leading-tight tracking-tight">
              {t('headline')}{' '}
              <span className="text-green-400">{t('headline_accent')}</span>
            </h1>
            <p className="mt-6 text-white/60 text-lg leading-relaxed max-w-2xl">
              {t('subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-16 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-green-700 tracking-tight">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-gray-500 leading-snug">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About content */}
      <section className="py-20 lg:py-28" style={{ background: 'linear-gradient(180deg, #f7faf8 0%, #ffffff 100%)' }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-green-700 text-xs uppercase tracking-[0.3em] font-semibold mb-4">
                Bizning tarix
              </p>
              <h2 className="text-gray-900 text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
                Qo&apos;qon shahrida zamonaviy{' '}
                <span className="text-green-700">ko&apos;chmas mulk</span> sohasi
              </h2>
              <div className="mt-6 space-y-4 text-gray-600 text-base leading-relaxed">
                <p>
                  Salom City Development — 2022 yilda tashkil etilgan Farg&apos;ona vodiysining yetakchi
                  ko&apos;chmas mulk kompaniyasi. Biz premium sifatli turar-joy majmualarini qurib,
                  odamlarga orzu qilgan hayotni taqdim etamiz.
                </p>
                <p>
                  Har bir loyihamiz — bu nafaqat bino, balki butun yashash ekotizimi: yashil hududlar,
                  bolalar maydonchalari, savdo rastalari va zamonaviy infratuzilma.
                </p>
                <p>
                  Bugungi kunda biz 3 ta bosqichda 45,000+ m² maydonni qurmoqdamiz va 500+ oilaga
                  yangi uy bo&apos;lmoqdamiz.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/flats"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-700 hover:bg-green-600 text-white rounded-lg font-semibold text-sm transition-all"
                >
                  Xonadonlarni ko&apos;rish
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                <a
                  href="tel:+998915057774"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-green-700/30 text-green-700 rounded-lg font-semibold text-sm hover:bg-green-50 transition-all"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13 1 .37 1.97.7 2.91a2 2 0 01-.45 2.11L8.09 10.05a16 16 0 006 6l1.31-1.27a2 2 0 012.11-.45c.94.33 1.91.57 2.91.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  +998 91 505 77 74
                </a>
              </div>
            </div>

            {/* Image */}
            <div className="relative">
              <div
                className="aspect-[4/3] rounded-2xl overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, #065f46, #0c1814)',
                  boxShadow: '0 25px 50px rgba(6,95,70,0.2)',
                }}
              >
                <img
                  src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80"
                  alt="Salom City binolari"
                  className="w-full h-full object-cover mix-blend-luminosity opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-950/80 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4">
                    <div className="text-white font-semibold text-sm">Salom City Development</div>
                    <div className="text-white/50 text-xs mt-1">Farg&apos;ona vodiysi, O&apos;zbekiston</div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-2xl bg-green-700/15 -z-10" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 rounded-2xl bg-green-700/8 -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-green-700 text-xs uppercase tracking-[0.3em] font-semibold mb-3">
              Qadriyatlarimiz
            </p>
            <h2 className="text-gray-900 text-3xl lg:text-4xl font-bold">
              Nima uchun <span className="text-green-700">Salom City?</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v) => (
              <div
                key={v.title}
                className="p-6 rounded-2xl border border-gray-100 hover:border-green-200 hover:shadow-lg hover:shadow-green-900/5 transition-all group"
              >
                <div className="text-3xl mb-4">{v.icon}</div>
                <h3 className="font-bold text-gray-900 text-lg group-hover:text-green-700 transition-colors">
                  {v.title}
                </h3>
                <p className="mt-2 text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-20 lg:py-28"
        style={{ background: 'linear-gradient(135deg, #0c1814 0%, #065f46 100%)' }}
      >
        <div className="max-w-4xl mx-auto px-5 text-center">
          <h2 className="text-white text-3xl lg:text-5xl font-bold">
            Xonadon xarid qilishga{' '}
            <span className="text-green-400">tayyormisiz?</span>
          </h2>
          <p className="mt-5 text-white/60 text-lg">
            Menejerimiz sizga mos xonadonni tanlashda yordam beradi.
            Bepul maslahat oling!
          </p>
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link
              href="/flats"
              className="inline-flex items-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-semibold transition-all hover:-translate-y-px"
            >
              Xonadonlarni ko&apos;rish
            </Link>
            <a
              href="tel:+998915057774"
              className="inline-flex items-center gap-2 px-8 py-4 border border-white/20 text-white rounded-xl font-semibold hover:bg-white/5 transition-all"
            >
              +998 91 505 77 74
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
