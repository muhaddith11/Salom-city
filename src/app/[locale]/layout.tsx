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
    uz: 'Salom City Development \u2014 Zamonaviy turar-joy majmuasi',
    ru: 'Salom City Development \u2014 \u0421\u043e\u0432\u0440\u0435\u043c\u0435\u043d\u043d\u044b\u0439 \u0436\u0438\u043b\u043e\u0439 \u043a\u043e\u043c\u043f\u043b\u0435\u043a\u0441',
    en: 'Salom City Development \u2014 Modern Residential Complex',
  };

  const descs: Record<string, string> = {
    uz: 'Salom City Development \u2014 zamonaviy xonadonlar, qulay infratuzilma va yuqori sifatli qurilish.',
    ru: 'Salom City Development \u2014 \u0441\u043e\u0432\u0440\u0435\u043c\u0435\u043d\u043d\u044b\u0435 \u043a\u0432\u0430\u0440\u0442\u0438\u0440\u044b, \u0443\u0434\u043e\u0431\u043d\u0430\u044f \u0438\u043d\u0444\u0440\u0430\u0441\u0442\u0440\u0443\u043a\u0442\u0443\u0440\u0430.',
    en: 'Salom City Development \u2014 premium apartments, modern infrastructure and high quality construction.',
  };

  const title = titles[locale] ?? titles[defaultLocale];
  const description = descs[locale] ?? descs[defaultLocale];
  const ogLocale =
    locale === 'ru' ? 'ru_RU' : locale === 'en' ? 'en_US' : 'uz_UZ';

  return {
    metadataBase: new URL('https://salomcity.uz'),
    title: { default: title, template: `%s \u00b7 Salom City` },
    description,
    keywords: [
      'salom city',
      'mavarounnahr',
      "qo'qon",
      'yaypan',
      'turar-joy',
      'xonadonlar',
      'apartments',
      '\u043a\u0432\u0430\u0440\u0442\u0438\u0440\u044b',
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
      icon: '/assets/logo.png',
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
  logo: 'https://salomcity.uz/assets/salomcity-logo.png',
  sameAs: [
    'https://t.me/salom_city',
    'https://www.instagram.com/salomcity.uz',
    'https://www.facebook.com/salomcity',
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
        {/* Service Worker */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
