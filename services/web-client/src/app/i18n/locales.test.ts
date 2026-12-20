import { ERROR_CODES } from '../api/errors';
import { initialLanguage, LANGUAGES, matchLanguage, resources } from './index';

const keys = (value: object, prefix = ''): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'object' && child ? keys(child as object, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

describe('locales', () => {
  const english = keys(resources.en.translation).sort();

  it.each(LANGUAGES.map((language) => language.tag))('%s has exactly the keys English has', (tag) => {
    expect(keys(resources[tag].translation).sort()).toEqual(english);
  });

  it.each(LANGUAGES.map((language) => language.tag))('%s has no empty text', (tag) => {
    const empty = keys(resources[tag].translation).filter((key) => {
      const value = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], resources[tag].translation);
      return typeof value !== 'string' || value.trim() === '';
    });
    expect(empty).toEqual([]);
  });

  it('has a message for every error code of the API', () => {
    const missing = ERROR_CODES.filter((code) => !english.includes(`errors.${code}`));
    expect(missing).toEqual([]);
  });
});

describe('initialLanguage', () => {
  it('keeps the language chosen before', () => {
    expect(initialLanguage('ja', ['en-US'])).toBe('ja');
  });

  it('follows the browser on a first visit', () => {
    expect(initialLanguage(null, ['fr-FR', 'en'])).toBe('fr');
    expect(initialLanguage(null, ['zh-CN'])).toBe('zh-Hans');
  });

  it('falls back to Vietnamese for a language it does not have', () => {
    expect(initialLanguage(null, ['de-DE'])).toBe('vi');
    expect(matchLanguage('de')).toBeUndefined();
  });
});
