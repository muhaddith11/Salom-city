import { Pathnames, LocalePrefix } from 'next-intl/routing';

/** Qo\u2018llab-quvvatlanadigan tillar */
export const locales = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof locales)[number];

/** Default til */
export const defaultLocale: Locale = 'uz';

/** Til nomlari — Language switcher uchun */
export const localeNames: Record<Locale, string> = {
  uz: "O\u2018zbek",
  ru: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439',
  en: 'English',
};

/** Til bayroqlari (emoji) */
export const localeFlags: Record<Locale, string> = {
  uz: '\ud83c\uddfa\ud83c\uddff',
  ru: '\ud83c\uddf7\ud83c\uddfa',
  en: '\ud83c\uddec\ud83c\udde7',
};

/** URL prefikslari */
export const localePrefix: LocalePrefix<typeof locales> = 'always';

/** Pathnames — agar URL'lar tillar orasida farq qilsa */
export const pathnames = {
  '/': '/',
  '/flats': '/flats',
  '/map': '/map',
  '/admin': '/admin',
  '/admin/login': '/admin/login',
  '/admin/apartments': '/admin/apartments',
  '/admin/apartments/new': '/admin/apartments/new',
} satisfies Pathnames<typeof locales>;
