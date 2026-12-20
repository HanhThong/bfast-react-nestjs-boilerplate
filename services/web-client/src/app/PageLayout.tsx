import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { APP_NAME } from './config';
import styles from './PageLayout.module.css';

export function PageLayout({ end, children }: { end: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <Link className={styles.brand} to="/">
          {APP_NAME}
        </Link>
        <div className={styles.end}>{end}</div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
