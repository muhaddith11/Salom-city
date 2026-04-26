import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, defaultLocale, Locale } from './config';

/**
 * next-intl uchun request konfiguratsiyasi.
 * Har bir so'rov uchun to'g'ri tarjima JSON'ini yuklaydi.
 *
 * Ishlaydi next.config.ts ichidagi `createNextIntlPlugin('./src/lib/i18n/request.ts')`
 * pointer bilan.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  // requestLocale — async Promise (Next.js 15)
  let locale = await requestLocale;

  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  try {
    const messages = (await import(`../../messages/${locale}.json`)).default;
    return { locale, messages };
  } catch {
    notFound();
  }
});
