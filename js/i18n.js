// i18n.js — language handling. All interface text lives in i18n/*.json.
export const LANGS = ['kk', 'ru', 'en'];
export const NAMES = { kk: 'Қазақша', ru: 'Русский', en: 'English' };
// If a text is missing in the chosen language, try these languages in order.
const FALLBACK = { kk: ['kk', 'ru', 'en'], ru: ['ru', 'kk', 'en'], en: ['en', 'ru', 'kk'] };
const dict = {};
let lang = 'kk';

export async function load() {
  await Promise.all(LANGS.map(async (l) => {
    const r = await fetch(`i18n/${l}.json`);
    if (!r.ok) throw new Error(`Cannot load i18n/${l}.json`);
    dict[l] = await r.json();
  }));
}
export const getLang = () => lang;
export function setLang(l) {
  if (!LANGS.includes(l)) return;
  lang = l;
  document.documentElement.lang = l; // helps screen readers pick the right voice
}

// t('key', {n: 3}) -> translated interface text. Values may be plural objects {one, few, many, other}.
export function t(key, p = {}) {
  let v = dict[lang]?.[key] ?? dict.kk?.[key];
  if (v === undefined) { console.warn('Missing i18n key:', key); return key; }
  if (typeof v === 'object') {
    const cat = new Intl.PluralRules(lang).select(p.n ?? 0);
    v = v[cat] ?? v.other ?? '';
  }
  return String(v).replace(/\{(\w+)\}/g, (m, k) => (p[k] ?? m));
}

// tr({kk:'..', ru:'..', en:'..'}) -> text in the current language (with fallback). Plain strings pass through.
export function tr(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  for (const l of FALLBACK[lang]) if (obj[l]) return obj[l];
  return '';
}
// pick(obj) -> {value, lang}: like tr(), but also tells which language was used.
export function pick(obj) {
  for (const l of FALLBACK[lang]) if (obj?.[l]) return { value: obj[l], lang: l };
  return { value: null, lang: null };
}
export const fmt = (n) => new Intl.NumberFormat(lang).format(n);
