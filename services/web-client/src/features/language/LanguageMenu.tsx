import { useTranslation } from 'react-i18next';
import { LANGUAGES, type Language } from '../../app/i18n';
import buttonStyles from '../../components/Button.module.css';
import { Flag } from './Flag';
import { LanguageList } from './LanguageList';
import styles from '../../components/Menu.module.css';
import { useMenu } from '../../components/use-menu';

export function LanguageMenu() {
  const { t, i18n } = useTranslation();
  const menu = useMenu();
  const language = (i18n.resolvedLanguage ?? 'en') as Language;
  const name = LANGUAGES.find((entry) => entry.tag === language)?.native ?? language;
  return (
    <div className={styles.menu} ref={menu.root}>
      <button
        type="button"
        {...menu.buttonProps}
        className={`${buttonStyles.button} ${buttonStyles.quiet}`}
        style={{ width: 40, padding: 0 }}
        aria-label={`${t('lang.label')}: ${name}`}
      >
        <Flag language={language} large />
      </button>
      {menu.open && (
        <div {...menu.panelProps} className={`${styles.panel} ${styles.narrow}`} aria-label={t('lang.label')}>
          <div className={styles.label}>{t('lang.label')}</div>
          <LanguageList onChosen={() => menu.close(true)} />
        </div>
      )}
    </div>
  );
}
