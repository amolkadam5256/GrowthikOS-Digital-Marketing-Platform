/** English text → translated text. Sentences with changing parts are written "Remove {0}?". */
export type Dictionary = Record<string, string>;

const normal = (text: string) => text.replace(/\s+/g, " ").trim();
const MONTH = /\b(Jan(uary)?|Feb(ruary)?|Mar(ch)?|Apr(il)?|May|June?|July?|Aug(ust)?|Sept?(ember)?|Oct(ober)?|Nov(ember)?|Dec(ember)?)\b/g;
const DATE = /^[A-Za-z,]{0,5}\s?(\d{1,2} [A-Z][a-z]{2,8}|[A-Z][a-z]{2,8} \d{1,2})\b/;

/** Returns a function that gives the translation of a text, or null when there is none. */
export function createTranslator(dictionary: Dictionary) {
  const exact = new Map(Object.entries(dictionary));
  const anyCase = new Map(Object.entries(dictionary).map(([key, value]) => [key.toLowerCase(), value]));
  const patterns = Object.entries(dictionary)
    .filter(([key]) => key.includes("{0}"))
    .sort(([a], [b]) => b.length - a.length)
    .map(([key, value]) => ({
      value,
      order: [...key.matchAll(/\{(\d)\}/g)].map((match) => match[1]),
      test: new RegExp(`^${key.split(/\{\d\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)")}$`),
    }));
  const known = new Map<string, string | null>();

  const find = (text: string): string | null => {
    const whole = exact.get(text) ?? anyCase.get(text.toLowerCase());
    if (whole !== undefined) return whole;
    const required = text.match(/^(.+?)( ?\*|:)$/); // "Name *", "Phone:"
    if (required) {
      const label = find(required[1]);
      if (label) return label + required[2];
    }
    for (const { test, value, order } of patterns) {
      const match = text.match(test);
      if (match) return value.replace(/\{(\d)\}/g, (_, n) => translate(match[order.indexOf(n) + 1]) ?? match[order.indexOf(n) + 1]);
    }
    if (text.includes(" · ")) {
      const parts = text.split(" · ");
      const done = parts.map(translate);
      if (done.some(Boolean)) return parts.map((part, i) => done[i] ?? part).join(" · ");
    }
    if (text.includes(", ")) { // a list of names
      const parts = text.split(", ");
      const done = parts.map((part) => anyCase.get(part.toLowerCase()));
      if (done.filter(Boolean).length > parts.length / 2) return parts.map((part, i) => done[i] ?? part).join(", ");
    }
    if (DATE.test(text)) return text.replace(MONTH, (month) => exact.get(month.slice(0, 3)) ?? month);
    return null;
  };

  function translate(raw: string): string | null {
    if (!/[A-Za-z]{2}/.test(raw)) return null;
    let result = known.get(raw);
    if (result === undefined) {
      const text = normal(raw);
      const found = find(text);
      // The space around a text separates it from its neighbours, so it stays.
      result = found && (/^\s/.test(raw) ? " " : "") + found + (/\s$/.test(raw) ? " " : "");
      if (known.size > 5000) known.clear();
      known.set(raw, result);
    }
    return result;
  }
  return translate;
}
