import { useId, useState, type InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon';
import styles from './TextField.module.css';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField({ label, hint, error, type = 'text', ...input }: TextFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const message = error ?? hint;
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.wrap}>
        <input
          {...input}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          className={[styles.input, isPassword ? styles.withReveal : ''].join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${id}-message` : undefined}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.reveal}
            aria-pressed={revealed}
            aria-label={t(revealed ? 'action.hide' : 'action.show')}
            onClick={() => setRevealed((shown) => !shown)}
          >
            <Icon name={revealed ? 'eye-off' : 'eye'} size={18} />
          </button>
        )}
      </div>
      {error ? (
        <span className={styles.error} id={`${id}-message`}>
          <Icon name="alert" size={14} />
          {error}
        </span>
      ) : (
        hint && (
          <span className={styles.hint} id={`${id}-message`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
