import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import fr from './locales/fr.json';
import id from './locales/id.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import th from './locales/th.json';
import vi from './locales/vi.json';
import zhHans from './locales/zh-Hans.json';

/**
 * In menu order: Latin scripts A–Z, then Thai, Hangul and Han. A new language also needs a file in locales/ and a flag
 * in features/language/Flag.module.css.
 */
export const LANGUAGES = [
  { tag: 'id', native: 'Bahasa Indonesia' },
  { tag: 'en', native: 'English' },
  { tag: 'fr', native: 'Français' },
  { tag: 'vi', native: 'Tiếng Việt' },
  { tag: 'th', native: 'ไทย' },
  { tag: 'ko', native: '한국어' },
  { tag: 'ja', native: '日本語' },
  { tag: 'zh-Hans', native: '简体中文' },
] as const;

export type Language = (typeof LANGUAGES)[number]['tag'];

export const DEFAULT_LANGUAGE: Language = 'vi';
const STORAGE_KEY = 'app.language';

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
  id: { translation: id },
  ja: { translation: ja },
  ko: { translation: ko },
  th: { translation: th },
  vi: { translation: vi },
  'zh-Hans': { translation: zhHans },
} as const satisfies Record<Language, unknown>;

const isLanguage = (tag: string): tag is Language => LANGUAGES.some((language) => language.tag === tag);

export function matchLanguage(tag: string): Language | undefined {
  const lower = tag.toLowerCase();
  if (lower === 'zh' || lower.startsWith('zh-cn') || lower.startsWith('zh-sg') || lower.startsWith('zh-hans')) {
    return 'zh-Hans';
  }
  const base = lower.split('-')[0]!;
  return LANGUAGES.find((language) => language.tag.toLowerCase() === base)?.tag;
}

export function initialLanguage(
  saved: string | null = readSaved(),
  browser: readonly string[] = navigator.languages,
): Language {
  if (saved && isLanguage(saved)) return saved;
  for (const tag of browser) {
    const match = matchLanguage(tag);
    if (match) return match;
  }
  return DEFAULT_LANGUAGE;
}

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function changeLanguage(language: Language): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Private browsing: the choice lasts until the tab closes.
  }
  await i18n.changeLanguage(language);
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
});

export function setUpI18n(language: Language = initialLanguage()): typeof i18n {
  void i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    returnNull: false,
  });
  document.documentElement.lang = language;
  return i18n;
}
