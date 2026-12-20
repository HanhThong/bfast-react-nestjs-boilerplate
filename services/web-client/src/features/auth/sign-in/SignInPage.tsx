import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { useLogInMutation } from '../../../app/api/api';
import { errorCode, errorKey } from '../../../app/api/errors';
import { useAppDispatch, useAppSelector, usePageTitle } from '../../../app/hooks';
import { Alert } from '../../../components/Alert';
import { AuthCard } from '../AuthCard';
import styles from '../AuthCard.module.css';
import { Button } from '../../../components/Button';
import { TextField } from '../../../components/TextField';
import type { FromState } from '../route-guards';
import { selectSessionNotice, signedIn } from '../session-slice';

export function SignInPage() {
  const { t } = useTranslation();
  usePageTitle('signIn.title');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as FromState | null)?.from;
  const sessionNotice = useAppSelector(selectSessionNotice);
  const [logIn, { isLoading, error, reset }] = useLogInMutation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [missing, setMissing] = useState<{ username?: boolean; password?: boolean }>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    reset();
    const nowMissing = { username: !username.trim(), password: !password };
    setMissing(nowMissing);
    if (nowMissing.username || nowMissing.password) return;
    const result = await logIn({ username, password });
    if ('data' in result && result.data) {
      dispatch(signedIn(result.data.accessToken));
      void navigate(from ?? '/', { replace: true });
    } else {
      setPassword('');
    }
  }

  const notice =
    sessionNotice === 'signedOut' ? (
      <Alert kind="success">{t('signOut.done')}</Alert>
    ) : sessionNotice === 'sessionEnded' ? (
      <Alert kind="info">{t('session.ended')}</Alert>
    ) : from ? (
      <Alert kind="info">{t('signIn.continue')}</Alert>
    ) : undefined;

  return (
    <AuthCard
      title={t('signIn.title')}
      subtitle={t('signIn.subtitle')}
      notice={notice}
      footer={
        <>
          {t('signIn.noAccount')}{' '}
          <Link to="/sign-up" state={location.state}>
            {t('signIn.toSignUp')}
          </Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        {error && (
          <Alert kind={errorCode(error) === 'TOO_MANY_LOGIN_ATTEMPTS' ? 'warning' : 'danger'}>{t(errorKey(error))}</Alert>
        )}
        <TextField
          label={t('field.username')}
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          error={missing.username ? t('valid.usernameRequired') : undefined}
        />
        <TextField
          label={t('field.password')}
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={missing.password ? t('valid.passwordRequired') : undefined}
        />
        <Button type="submit" block busy={isLoading}>
          {t('action.signIn')}
        </Button>
      </form>
    </AuthCard>
  );
}
