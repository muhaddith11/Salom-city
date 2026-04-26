import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import type { Metadata } from 'next';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/sections/Footer';
import { BackToTop } from '@/components/ui/BackToTop';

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

const values = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Sifat',
    desc: "Har bir kvadrat metrga alohida e'tibor. Faqat sertifikatlangan materiallar va malakali ustalar.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Ishonch',
    desc: "Shaffof bitimlar, aniq muddatlar va majburiyatlarga to'liq rioya qilish.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 6v6l4 2" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Innovatsiya',
    desc: "Zamonaviy arxitektura, energiya tejamkor texnologiyalar va aqlli uy tizimlari.",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Atrof-muhit',
    desc: "Yashil hududlar, parklarning ko'pligi — sog'lom yashash muhiti uchun.",
  },
];

const milestones = [
  { year: '2022', text: "Salom City Development tashkil etildi, birinchi loyiha boshlandi" },
  { year: '2023', text: "Mavarounnahr bosqichi qurilishi boshlandi — 240+ xonadon" },
  { year: '2024', text: "Mavarounnahr 2.0 loyihasi e'lon qilindi — aqlli uy texnologiyalari" },
  { year: '2026', text: "Birinchi ikki bosqich topshirilishi rejalashtirilgan" },
];

export default async function AboutPage() {
  const t = await getTranslations('about');

  return (
    <>
      <Navbar />
      <main id="top">

        {/* ── HERO ── */}
        <header
          className="relative overflow-hidden"
          style={{
            minHeight: '70svh',
            display: 'flex',
            alignItems: 'flex-end',
            background: 'linear-gradient(140deg, #071510 0%, #0d2218 50%, #071812 100%)',
          }}
        >
          {/* Background pattern */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%2310b981' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            opacity: 1,
          }} />
          {/* Glow blob */}
          <div style={{
            position: 'absolute', top: '30%', left: '10%',
            width: 600, height: 600, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          <div style={{
            position: 'relative',
            maxWidth: 1280,
            margin: '0 auto',
            padding: 'clamp(80px,12vh,120px) clamp(20px,4vw,32px)',
            width: '100%',
          }}>
            {/* Back link */}
            <Link
              href="/"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                color: 'rgba(255,255,255,0.4)',
                fontSize: 13, textDecoration: 'none', marginBottom: 40,
                transition: 'color 0.2s',
              }}
              className="hover:text-white"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Bosh sahifaga qaytish
            </Link>

            {/* Eyebrow */}
            <p style={{
              color: 'rgba(110,231,183,0.7)',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.25em',
              marginBottom: 20,
            }}>
              {t('eyebrow')}
            </p>

            {/* Title */}
            <h1 style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(40px, 7vw, 80px)',
              color: '#fff',
              fontWeight: 400,
              letterSpacing: '-0.025em',
              lineHeight: 1.05,
              margin: '0 0 24px',
            }}>
              {t('headline')}{' '}
              <em style={{ fontStyle: 'normal', color: '#10b981' }}>{t('headline_accent')}</em>
            </h1>

            <p style={{
              color: 'rgba(255,255,255,0.5)',
              fontSize: 'clamp(15px,1.8vw,18px)',
              lineHeight: 1.7,
              maxWidth: 580,
              margin: 0,
            }}>
              {t('subtitle')}
            </p>

            {/* Accent line */}
            <div style={{ width: 64, height: 3, background: 'linear-gradient(90deg, #10b981, transparent)', borderRadius: 2, marginTop: 36 }} />
          </div>
        </header>

        {/* ── STATS STRIP ── */}
        <section style={{ background: '#071510', color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at 20% 50%, rgba(16,185,129,0.07) 0%, transparent 60%)',
            pointerEvents: 'none',
          }} />
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '52px clamp(20px,4vw,32px)', position: 'relative' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '36px 24px' }}
              className="lg:grid-cols-4">
              {stats.map((s, i) => (
                <div key={i}>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px', color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>
                    {s.label}
                  </div>
                  <div style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontSize: 'clamp(28px, 3.5vw, 42px)',
                    color: '#fff', lineHeight: 1, letterSpacing: '-0.01em',
                  }}>
                    {s.value}
                  </div>
                  <div style={{ width: 24, height: 2, background: '#10b981', borderRadius: 1, marginTop: 10, opacity: 0.5 }} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ABOUT CONTENT ── */}
        <section className="bg-marble" style={{ padding: 'clamp(64px,10vw,100px) 0' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)' }}>
            <div style={{ display: 'grid', gap: '48px 64px', alignItems: 'center' }}
              className="lg:two-cols">
              <div>
                <p style={{
                  color: 'var(--color-brand-700)',
                  fontSize: 11, textTransform: 'uppercase',
                  letterSpacing: '0.25em', fontWeight: 700, marginBottom: 16,
                }}>
                  Bizning tarix
                </p>
                <div style={{ width: 40, height: 3, background: '#10b981', borderRadius: 2, marginBottom: 28 }} />
                <h2 style={{
                  fontFamily: "'Instrument Serif', Georgia, serif",
                  fontSize: 'clamp(28px, 4vw, 44px)',
                  color: '#0c1814',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                  margin: '0 0 28px',
                  fontWeight: 400,
                }}>
                  Qo&apos;qon shahrida zamonaviy{' '}
                  <em style={{ fontStyle: 'normal', color: 'var(--color-brand-700)' }}>
                    ko&apos;chmas mulk
                  </em>{' '}
                  sohasi
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, color: '#4b5563', fontSize: 16, lineHeight: 1.8 }}>
                  <p style={{ margin: 0 }}>
                    Salom City Development — 2022 yilda tashkil etilgan Farg&apos;ona vodiysining yetakchi
                    ko&apos;chmas mulk kompaniyasi. Biz premium sifatli turar-joy majmualarini qurib,
                    odamlarga orzu qilgan hayotni taqdim etamiz.
                  </p>
                  <p style={{ margin: 0 }}>
                    Har bir loyihamiz — bu nafaqat bino, balki butun yashash ekotizimi: yashil hududlar,
                    bolalar maydonchalari, savdo rastalari va zamonaviy infratuzilma.
                  </p>
                  <p style={{ margin: 0 }}>
                    Bugungi kunda biz 3 ta bosqichda 45,000+ m² maydonni qurmoqdamiz va 500+ oilaga
                    yangi uy bo&apos;lmoqdamiz.
                  </p>
                </div>
                <div style={{ marginTop: 36, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <Link
                    href="/flats"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '13px 26px',
                      background: '#0d2218', color: '#fff',
                      borderRadius: 12, fontWeight: 600, fontSize: 14,
                      textDecoration: 'none', transition: 'background 0.2s',
                    }}
                    className="hover:bg-[#065f46]"
                  >
                    Xonadonlarni ko&apos;rish
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Link>
                  <a
                    href="tel:+998915057774"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '13px 26px',
                      border: '1px solid rgba(0,0,0,0.12)', color: '#0d2218',
                      borderRadius: 12, fontWeight: 500, fontSize: 14,
                      textDecoration: 'none', background: 'rgba(255,255,255,0.7)',
                    }}
                  >
                    +998 91 505 77 74
                  </a>
                </div>
              </div>

              {/* Image + milestones */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{
                  aspectRatio: '4/3', borderRadius: 20, overflow: 'hidden', position: 'relative',
                  background: 'linear-gradient(135deg, #065f46, #0c1814)',
                  boxShadow: '0 25px 50px rgba(6,95,70,0.2)',
                }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/project-2.jpg"
                    alt="Salom City binolari"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.75 }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(7,21,16,0.7) 0%, transparent 60%)' }} />
                  <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
                    <div style={{
                      background: 'rgba(255,255,255,0.08)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12, padding: '12px 16px',
                    }}>
                      <div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>Salom City Development</div>
                      <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 3 }}>
                        Farg&apos;ona vodiysi, O&apos;zbekiston
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MILESTONES ── */}
        <section style={{ background: '#071510', padding: 'clamp(56px,8vw,88px) 0', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at 80% 50%, rgba(16,185,129,0.06) 0%, transparent 60%)',
            pointerEvents: 'none',
          }} />
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)', position: 'relative' }}>
            <p style={{ color: 'rgba(110,231,183,0.6)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: 16 }}>
              Rivojlanish yo&apos;li
            </p>
            <h2 style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(26px, 3.5vw, 40px)',
              color: '#fff', fontWeight: 400,
              letterSpacing: '-0.02em', margin: '0 0 48px',
            }}>
              Salom City tarixi
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 2 }}>
              {milestones.map((m, i) => (
                <div key={i} style={{
                  padding: '28px 24px',
                  borderTop: '2px solid',
                  borderTopColor: i === 0 ? '#10b981' : 'rgba(255,255,255,0.08)',
                  position: 'relative',
                }}>
                  <div style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontSize: 36, color: i === 0 ? '#10b981' : 'rgba(255,255,255,0.2)',
                    lineHeight: 1, marginBottom: 12,
                  }}>
                    {m.year}
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── VALUES ── */}
        <section className="bg-warm" style={{ padding: 'clamp(64px,10vw,100px) 0' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)' }}>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ color: 'var(--color-brand-700)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.25em', marginBottom: 16 }}>
                Qadriyatlarimiz
              </p>
              <h2 style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontSize: 'clamp(28px, 4vw, 44px)',
                color: '#0c1814',
                letterSpacing: '-0.02em',
                fontWeight: 400,
                margin: 0,
              }}>
                Nima uchun{' '}
                <em style={{ fontStyle: 'normal', color: 'var(--color-brand-700)' }}>Salom City?</em>
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
              {values.map((v, i) => (
                <div
                  key={i}
                  style={{
                    padding: '28px 24px',
                    background: '#fff',
                    borderRadius: 16,
                    border: '1px solid rgba(6,95,70,0.08)',
                    boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
                    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                  }}
                  className="value-card"
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: 10,
                    background: '#ecfdf5',
                    color: '#065f46',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: 18,
                  }}>
                    {v.icon}
                  </div>
                  <h3 style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontSize: 20, fontWeight: 400,
                    color: '#0c1814',
                    margin: '0 0 10px',
                    letterSpacing: '-0.01em',
                  }}>
                    {v.title}
                  </h3>
                  <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{ background: '#0d2218', padding: 'clamp(64px,10vw,100px) 0' }}>
          <div style={{ maxWidth: 740, margin: '0 auto', padding: '0 clamp(20px,4vw,32px)', textAlign: 'center' }}>
            <h2 style={{
              fontFamily: "'Instrument Serif', Georgia, serif",
              fontSize: 'clamp(32px, 5vw, 52px)',
              color: '#fff',
              letterSpacing: '-0.02em',
              margin: '0 0 20px',
              lineHeight: 1.1,
              fontWeight: 400,
            }}>
              Xonadon xarid qilishga{' '}
              <em style={{ fontStyle: 'normal', color: '#10b981' }}>tayyormisiz?</em>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16, maxWidth: 440, margin: '0 auto 40px', lineHeight: 1.7 }}>
              Menejerimiz sizga mos xonadonni tanlashda yordam beradi. Bepul maslahat oling!
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              <Link
                href="/flats"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '14px 28px',
                  background: '#10b981', color: '#fff',
                  borderRadius: 12, fontWeight: 600, fontSize: 15,
                  textDecoration: 'none', transition: 'background 0.2s',
                }}
                className="hover:bg-[#059669]"
              >
                Xonadonlarni ko&apos;rish
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
              <a
                href="tel:+998915057774"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '14px 28px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#fff', borderRadius: 12, fontWeight: 500, fontSize: 15,
                  textDecoration: 'none', background: 'rgba(255,255,255,0.06)',
                }}
              >
                +998 91 505 77 74
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />

      <style>{`
        .lg\\:two-cols {
          grid-template-columns: 1fr;
        }
        @media (min-width: 1024px) {
          .lg\\:two-cols {
            grid-template-columns: 1fr 1fr;
          }
        }
        .lg\\:grid-cols-4 {
          grid-template-columns: repeat(4, 1fr);
        }
        @media (max-width: 768px) {
          .lg\\:grid-cols-4 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        .value-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 24px -6px rgba(6,95,70,0.12);
        }
      `}</style>
    </>
  );
}
