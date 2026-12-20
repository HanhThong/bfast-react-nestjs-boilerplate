import type { ReactNode } from 'react';
import styles from './AuthCard.module.css';

export function AuthCard({
  title,
  subtitle,
  notice,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  notice?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.head}>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {notice && <div className={styles.notice}>{notice}</div>}
        {children}
        <p className={styles.footer}>{footer}</p>
      </div>
    </div>
  );
}

