import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { api, useGetMeQuery, useLogOutMutation } from '../../app/api/api';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { LANGUAGES, type Language } from '../../app/i18n';
import buttonStyles from '../../components/Button.module.css';
import { Flag } from '../language/Flag';
import { Icon } from '../../components/Icon';
import { LanguageList } from '../language/LanguageList';
import styles from '../../components/Menu.module.css';
import { useMenu } from '../../components/use-menu';
import { selectSessionStatus, signedOut } from '../auth/session-slice';

export function AccountMenu() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const menu = useMenu();
  // Nothing to show, and nothing to ask the API, until the session is known to be signed in.
  const signedIn = useAppSelector(selectSessionStatus) === 'signedIn';
  const { data: me } = useGetMeQuery(undefined, { skip: !signedIn });
  const [logOut, { isLoading: signingOut }] = useLogOutMutation();
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const language = (i18n.resolvedLanguage ?? 'en') as Language;
  const languageName = LANGUAGES.find((entry) => entry.tag === language)?.native ?? language;

  async function signOut() {
    // The browser forgets the session whatever the API answers: a dead network never leaves a signed-in page behind.
    await logOut();
    dispatch(signedOut('signedOut'));
    dispatch(api.util.resetApiState());
    // Replacing the entry keeps Back from showing the home page again.
    void navigate('/sign-in', { replace: true });
  }

  if (!signedIn) return null;

  return (
    <div className={styles.menu} ref={menu.root}>
      <button
        type="button"
        {...menu.buttonProps}
        className={`${buttonStyles.button} ${buttonStyles.quiet}`}
        style={{ padding: '0 8px 0 12px', gap: 6 }}
        aria-label={t('menu.account')}
      >
        <span style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{me?.name ?? '…'}</span>
        <Icon name="chevron" size={14} />
      </button>
      {menu.open && (
        <div {...menu.panelProps} className={styles.panel} aria-label={t('menu.account')}>
          <div className={styles.head}>
            <strong>{me?.name}</strong>
            <span>{me?.username}</span>
          </div>
          <div className={styles.separator} role="separator" />
          <div className={styles.label}>{t('menu.settings')}</div>
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            aria-expanded={languagesOpen}
            onClick={() => {
              setLanguagesOpen((open) => !open);
              menu.focusItem((all) => all.find((item) => item.ariaChecked === 'true'));
            }}
          >
            <Flag language={language} />
            <span>{t('lang.label')}</span>
            <span className={styles.end}>
              {languageName}
              <Icon name="chevron-right" size={14} className={languagesOpen ? styles.rotated : undefined} />
            </span>
          </button>
          {languagesOpen && (
            <LanguageList
              nested
              onChosen={() => {
                setLanguagesOpen(false);
                menu.close(true);
              }}
            />
          )}
          <div className={styles.separator} role="separator" />
          <button
            type="button"
            role="menuitem"
            className={styles.item}
            aria-busy={signingOut}
            disabled={signingOut}
            onClick={() => void signOut()}
          >
            <Icon name="sign-out" />
            <span>{t('action.signOut')}</span>
            {signingOut && <span className={`spinner ${styles.smallSpinner}`} aria-hidden="true" />}
          </button>
        </div>
      )}
    </div>
  );
}
