import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Button.module.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'quiet';
  block?: boolean;
  busy?: boolean;
  children: ReactNode;
}

export function Button({ variant = 'primary', block = false, busy = false, children, className, ...rest }: ButtonProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      {...rest}
      className={[styles.button, styles[variant], block ? styles.block : '', className ?? ''].join(' ')}
      disabled={busy || rest.disabled}
      aria-busy={busy}
    >
      <span className={styles.label}>{children}</span>
      {busy && (
        <>
          <span className={`spinner ${styles.spinner}`} aria-hidden="true" />
          <span className="visually-hidden">{t('action.busy')}</span>
        </>
      )}
    </button>
  );
}
