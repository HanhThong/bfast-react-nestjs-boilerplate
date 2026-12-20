import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { useLogInMutation, useRegisterMutation } from '../../../app/api/api';
import { errorCode, errorKey } from '../../../app/api/errors';
import { useAppDispatch, usePageTitle } from '../../../app/hooks';
import { Alert } from '../../../components/Alert';
import { AuthCard } from '../AuthCard';
import styles from '../AuthCard.module.css';
import { Button } from '../../../components/Button';
import { TextField } from '../../../components/TextField';
import type { FromState } from '../route-guards';
import { signedIn } from '../session-slice';
import { validateSignUp, type SignUpErrors, type SignUpValues } from './validate';

/** The API's register does not sign in, so the page signs in next with the same username and password. */
export function SignUpPage() {
  const { t } = useTranslation();
  usePageTitle('signUp.title');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [register, registration] = useRegisterMutation();
  const [logIn, signIn] = useLogInMutation();
  const [values, setValues] = useState<SignUpValues>({ username: '', name: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [usernameTaken, setUsernameTaken] = useState(false);

  const update = (field: keyof SignUpValues) => (event: { target: { value: string } }) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    registration.reset();
    setUsernameTaken(false);
    const found = validateSignUp(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const username = values.username.trim().toLowerCase();
    const created = await register({ username, password: values.password, name: values.name.trim() });
    if (!('data' in created)) {
      if (errorCode(created.error) === 'USERNAME_TAKEN') setUsernameTaken(true);
      return;
    }
    const session = await logIn({ username, password: values.password });
    if ('data' in session && session.data) {
      dispatch(signedIn(session.data.accessToken));
      void navigate((location.state as FromState | null)?.from ?? '/', { replace: true });
    } else {
      // The account exists; only signing in failed. The sign-in page takes it from there.
      void navigate('/sign-in', { replace: true, state: location.state });
    }
  }

  const formError = registration.error && !usernameTaken ? registration.error : signIn.error;

  return (
    <AuthCard
      title={t('signUp.title')}
      footer={
        <>
          {t('signUp.haveAccount')}{' '}
          <Link to="/sign-in" state={location.state}>
            {t('signUp.toSignIn')}
          </Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        {formError && <Alert kind="danger">{t(errorKey(formError))}</Alert>}
        <TextField
          label={t('field.username')}
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={values.username}
          onChange={update('username')}
          hint={t('field.usernameHint')}
          error={usernameTaken ? t('errors.USERNAME_TAKEN') : errors.username && t(errors.username)}
        />
        <TextField
          label={t('field.name')}
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={update('name')}
          hint={t('field.nameHint')}
          error={errors.name && t(errors.name)}
        />
        <TextField
          label={t('field.password')}
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={update('password')}
          hint={t('field.passwordHint')}
          error={errors.password && t(errors.password)}
        />
        <TextField
          label={t('field.confirm')}
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={update('confirm')}
          error={errors.confirm && t(errors.confirm)}
        />
        <Button type="submit" block busy={registration.isLoading || signIn.isLoading}>
          {t('action.signUp')}
        </Button>
      </form>
    </AuthCard>
  );
}
