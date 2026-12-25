import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { defaultLocale, fullLocales, isLocale, LANGUAGE_COOKIE } from "./i18n/config";

/**
 * Global proxy — runs on every matched request at the edge.
 * Replaces the deprecated `middleware.ts` convention in Next.js 16+.
 *
 * Current responsibilities (foundation only):
 *  - Attaches security / hardening HTTP headers
 *
 * Future responsibilities:
 *  - JWT / session authentication checks
 *  - Role-based route protection
 *  - Locale / i18n redirects
 *  - Rate-limiting headers
 *  - A/B testing
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  // The address decides the language, then the visitor's last choice.
  const segment = request.nextUrl.pathname.split("/")[1];
  const fromAddress = segment && isLocale(segment) ? segment : null;
  const remembered = fullLocales.find((code) => code === request.cookies.get(LANGUAGE_COOKIE)?.value);
  requestHeaders.set("x-growthik-locale", fromAddress ?? remembered ?? defaultLocale);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Someone who opens /mr keeps Marathi on the next pages. Background loading of links must not change it.
  if (
    fromAddress && fromAddress !== remembered && fullLocales.includes(fromAddress)
    && request.headers.get("sec-fetch-dest") === "document"
  ) {
    response.cookies.set(LANGUAGE_COOKIE, fromAddress, {
      path: "/", maxAge: 31536000, sameSite: "lax", secure: request.nextUrl.protocol === "https:",
    });
  }

  // Security headers applied at the edge (before the page is rendered)
  response.headers.set("X-DNS-Prefetch-Control", "on");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self)"
  );

  return response;
}

/**
 * Matcher — only run on page routes.
 * Excludes static files, images, and Next.js internals.
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/|icons/|images/|logos/).*)",
  ],
};
