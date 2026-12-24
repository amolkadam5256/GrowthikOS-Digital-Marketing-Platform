import { fullLocales, localeMeta } from "@/i18n/config";

/** The languages the whole site is available in, for a <select>. */
export const LanguageOptions = () => fullLocales.map((code) => (
  <option key={code} value={code} translate="no">{localeMeta[code].nativeLabel}</option>
));
