import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, DM_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, Locale, defaultLocale } from '@/lib/i18n/config';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import '../globals.css';

const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display-loaded',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body-loaded',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfcf9' },
    { media: '(prefers-color-scheme: dark)', color: '#0c1814' },
  ],
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const titles: Record<string, string> = {
    uz: 'Salom City Development — Zamonaviy turar-joy majmuasi',
    ru: 'Salom City Development — Современный жилой комплекс',
    en: 'Salom City Development — Modern Residential Complex',
  };

  const descs: Record<string, string> = {
    uz: 'Salom City Development — zamonaviy xonadonlar, qulay infratuzilma va yuqori sifatli qurilish.',
    ru: 'Salom City Development — современные квартиры, удобная инфраструктура.',
    en: 'Salom City Development — premium apartments, modern infrastructure and high quality construction.',
  };

  const title = titles[locale] ?? titles[defaultLocale];
  const description = descs[locale] ?? descs[defaultLocale];
  const ogLocale =
    locale === 'ru' ? 'ru_RU' : locale === 'en' ? 'en_US' : 'uz_UZ';

  return {
    metadataBase: new URL('https://salomcity.uz'),
    title: { default: title, template: `%s · Salom City` },
    description,
    keywords: [
      'salom city',
      'mavarounnahr',
      "qo'qon",
      'yaypan',
      'turar-joy',
      'xonadonlar',
      'apartments',
      'квартиры',
    ],
    authors: [{ name: 'Salom City Development' }],
    formatDetection: { email: false, address: false, telephone: true },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        uz: '/uz',
        ru: '/ru',
        en: '/en',
      },
    },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: `https://salomcity.uz/${locale}`,
      siteName: 'Salom City Development',
      title,
      description,
      images: [
        {
          url: '/assets/og-cover.jpg',
          width: 1200,
          height: 630,
          alt: 'Salom City Development',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/assets/og-cover.jpg'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/assets/icon-192.png', type: 'image/png', sizes: '192x192' },
        { url: '/assets/icon-512.png', type: 'image/png', sizes: '512x512' },
      ],
      apple: '/assets/apple-touch-icon.png',
    },
    manifest: '/manifest.webmanifest',
  };
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Salom City Development',
  url: 'https://salomcity.uz/',
  logo: 'https://salomcity.uz/assets/logo.png',
  sameAs: [
    'https://t.me/salom_city_manager',
    'https://www.instagram.com/salomcity.uz',
    'https://www.facebook.com/salomqoqoncity',
    'https://www.youtube.com/channel/UCTCt2juo-rR1yNVFJ4y2itQ',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+998-91-505-77-74',
    contactType: 'sales',
    areaServed: 'UZ',
    availableLanguage: ['Uzbek', 'Russian', 'English'],
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Noto'g'ri locale → 404
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      dir="ltr"
      className={`${display.variable} ${body.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body>
        <LoadingScreen />
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        {/* Service Worker — faqat productionda. Dev'da mavjud SW'lar
            eski kesh bermasligi uchun o'chiriladi. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              process.env.NODE_ENV === 'production'
                ? `if ('serviceWorker' in navigator) {
                     window.addEventListener('load', () => {
                       navigator.serviceWorker.register('/sw.js').catch(() => {});
                     });
                   }`
                : `if ('serviceWorker' in navigator) {
                     navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
                   }
                   if (window.caches) { caches.keys().then(ks => ks.forEach(k => caches.delete(k))); }`,
          }}
        />
      </body>
    </html>
  );
}
