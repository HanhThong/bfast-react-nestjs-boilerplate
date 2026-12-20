import 'i18next';
import type en from './locales/en.json';

/** Keys are typed from the English file: `t('no.such.key')` fails the build. */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}
