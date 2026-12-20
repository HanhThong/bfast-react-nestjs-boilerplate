import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Alert.module.css';

const ICONS: Record<AlertKind, IconName> = { danger: 'alert', warning: 'warn', info: 'info', success: 'check-circle' };

export type AlertKind = 'danger' | 'warning' | 'info' | 'success';

export function Alert({ kind, children }: { kind: AlertKind; children: ReactNode }) {
  return (
    <div className={`${styles.alert} ${styles[kind]}`} role={kind === 'danger' || kind === 'warning' ? 'alert' : 'status'}>
      <Icon name={ICONS[kind]} />
      <span>{children}</span>
    </div>
  );
}
