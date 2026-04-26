import createMiddleware from 'next-intl/middleware';
import { withAuth, NextRequestWithAuth } from 'next-auth/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, localePrefix } from './lib/i18n/config';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix,
  localeDetection: true,
});

const authMiddleware = withAuth(
  (req: NextRequestWithAuth) => intlMiddleware(req as NextRequest),
  {
    callbacks: { authorized: ({ token }) => !!token },
    pages: { signIn: `/${defaultLocale}/admin/login` },
  },
);

export default function middleware(req: NextRequest): NextResponse {
  console.log('Middleware running for:', req.nextUrl.pathname);
  const isAdminPage = /^\/[a-z]{2}\/admin/.test(req.nextUrl.pathname);
  const isLoginPage = /^\/[a-z]{2}\/admin\/login/.test(req.nextUrl.pathname);

  if (isAdminPage && !isLoginPage) {
    return authMiddleware(req as NextRequestWithAuth, {} as never) as NextResponse;
  }
  return intlMiddleware(req) as NextResponse;
}

export const config = {
  matcher: [
    // Match root
    '/',
    // Match all locales
    '/(uz|ru|en)/:path*',
    // Match everything except static files and api
    '/((?!api|_next|_static|assets|favicon.ico|sw.js|manifest.webmanifest).*)',
  ],
};
