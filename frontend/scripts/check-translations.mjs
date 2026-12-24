// Lists what is still English in each language of the site. Usage: npm run translations [-- <language>]
import fs from "node:fs";
import { clean, extract } from "./extract-text.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const keep = new Set(read("i18n/keep-english.json"));
const offered = fs.readFileSync("i18n/config.ts", "utf8").match(/fullLocales: Locale\[\] = \[(.*?)\]/)[1].match(/[a-z]{2}/g);
const languages = process.argv[2] ? [process.argv[2]] : offered.filter((code) => code !== "en");
const texts = [...extract(["app"])].filter(([text]) => !keep.has(text));

let missing = 0;
for (const code of languages) {
  const file = `public/i18n/${code}.json`;
  const dictionary = fs.existsSync(file) ? read(file) : {};
  const known = new Set(Object.keys(dictionary).map((key) => key.toLowerCase()));
  for (const [text, from] of texts) {
    if (!known.has(clean(text).toLowerCase()) && ++missing) console.log(`${code}  ${from}: ${text}`);
  }
  // A sentence such as "Remove {0}?" must keep its changing parts.
  const parts = (text) => (text.match(/\{\d\}/g) ?? []).sort().join();
  for (const [key, value] of Object.entries(dictionary)) {
    if (parts(key) !== parts(value) && ++missing) console.log(`${code}  parts differ: ${key}`);
  }
}
console.log(missing ? `${missing} texts to translate` : `${languages.join(", ")}: complete`);
process.exit(missing ? 1 : 0);
