import { useTranslation } from 'react-i18next';

export function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        alignContent: 'center',
        gap: 'var(--space-3)',
        color: 'var(--muted)',
      }}
    >
      <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3, color: 'var(--accent)' }} />
      <span>{t('session.restoring')}</span>
    </div>
  );
}
