import { useTranslation } from 'react-i18next';
import { changeLanguage, LANGUAGES, type Language } from '../../app/i18n';
import { Flag } from './Flag';
import { Icon } from '../../components/Icon';
import styles from '../../components/Menu.module.css';

export function LanguageList({ onChosen, nested = false }: { onChosen: () => void; nested?: boolean }) {
  const { i18n } = useTranslation();
  return (
    <div role="group" className={nested ? styles.nested : undefined}>
      {LANGUAGES.map(({ tag, native }) => {
        const current = i18n.resolvedLanguage === tag;
        return (
          <button
            key={tag}
            type="button"
            role="menuitemradio"
            aria-checked={current}
            className={styles.item}
            onClick={() => {
              void changeLanguage(tag as Language);
              onChosen();
            }}
          >
            <Flag language={tag} />
            <span lang={tag}>{native}</span>
            {current && <Icon name="check" className={styles.check} />}
          </button>
        );
      })}
    </div>
  );
}
