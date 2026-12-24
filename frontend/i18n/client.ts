import { defaultLocale, fullLocales, localeMeta, stripLocaleFromPathname, LANGUAGE_COOKIE, type Locale } from "./config";

let translate: ((text: string) => string | null) | null = null;
export const setTranslator = (value: typeof translate) => { translate = value; };

/** The text as the visitor sees it, for searches that must find translated names. */
export const asShown = (text: string) => translate?.(text) ?? text;

/** The language the page is shown in now. */
export const currentLanguage = (): Locale =>
  typeof document === "undefined"
    ? defaultLocale
    : fullLocales.find((code) => localeMeta[code].intlLocale === document.documentElement.lang) ?? defaultLocale;

/** Remembers the language for the whole site and opens the current page in it. */
export function changeLanguage(locale: Locale) {
  document.cookie = `${LANGUAGE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  const path = stripLocaleFromPathname(location.pathname);
  const target = path === "/" && locale !== defaultLocale ? `/${locale}` : path;
  if (target === location.pathname) location.reload();
  else location.assign(target + location.search);
}
