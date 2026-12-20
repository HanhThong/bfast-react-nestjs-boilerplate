import { useTranslation } from 'react-i18next';
import { useGetMeQuery } from '../../app/api/api';
import { usePageTitle } from '../../app/hooks';
import { Icon } from '../../components/Icon';
import styles from './HomePage.module.css';

/** The empty card is where the product's first feature goes. */
export function HomePage() {
  const { t } = useTranslation();
  usePageTitle('home.title');
  const { data: me } = useGetMeQuery();

  return (
    <>
      {me ? (
        <div className={styles.head}>
          <h1>{t('home.greeting', { name: me.name })}</h1>
          <p>{t('home.subtitle')}</p>
        </div>
      ) : (
        <div className={styles.head} aria-busy="true">
          <span className="visually-hidden">{t('home.loadingProfile')}</span>
          <div className={styles.skeleton} style={{ height: 32, width: 280, maxWidth: '100%', marginBottom: 10 }} />
          <div className={styles.skeleton} style={{ width: 140 }} />
        </div>
      )}
      <div className={styles.grid}>
        <section className={styles.card} aria-labelledby="profile-title">
          <h2 id="profile-title">{t('home.profile')}</h2>
          {me ? (
            <dl className={styles.details}>
              <div>
                <dt>{t('home.displayName')}</dt>
                <dd>{me.name}</dd>
              </div>
              <div>
                <dt>{t('home.username')}</dt>
                <dd className={styles.mono}>{me.username}</dd>
              </div>
            </dl>
          ) : (
            <div aria-hidden="true">
              <div className={styles.skeleton} style={{ width: 90, height: 12, marginBottom: 8 }} />
              <div className={styles.skeleton} style={{ width: '60%', marginBottom: 20 }} />
              <div className={styles.skeleton} style={{ width: 90, height: 12, marginBottom: 8 }} />
              <div className={styles.skeleton} style={{ width: '45%' }} />
            </div>
          )}
        </section>
        <section className={`${styles.card} ${styles.empty}`}>
          <span className={styles.emptyIcon}>
            <Icon name="box" size={22} />
          </span>
          <h3>{t('home.emptyTitle')}</h3>
          <p>{t('home.emptyBody')}</p>
        </section>
      </div>
    </>
  );
}
