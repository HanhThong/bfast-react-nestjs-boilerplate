import type { Language } from '../../app/i18n';
import styles from './Flag.module.css';

/** Decorative: the language's name is always next to it or in the control's label. */
export function Flag({ language, large = false }: { language: Language; large?: boolean }) {
  return (
    <span className={[styles.flag, styles[language], large ? styles.large : ''].join(' ')} aria-hidden="true" />
  );
}
