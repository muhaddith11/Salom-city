import { createNavigation } from 'next-intl/navigation';
import { locales, localePrefix } from './config';

/**
 * next-intl navigation helpers.
 *
 * Ishlatish:
 *   import { Link, redirect, usePathname, useRouter } from '@/lib/i18n/navigation';
 *
 *   // Locale-aware link:
 *   <Link href="/flats">Xonadonlar</Link>
 *   // /uz/flats yoki /ru/flats ga aylanadi (joriy locale bo\u2018yicha)
 */

export const {
  Link,
  redirect,
  usePathname,
  useRouter,
  getPathname,
} = createNavigation({ locales, localePrefix });
