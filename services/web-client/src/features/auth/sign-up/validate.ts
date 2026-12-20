export interface SignUpValues {
  username: string;
  name: string;
  password: string;
  confirm: string;
}

export type SignUpErrors = Partial<
  Record<
    keyof SignUpValues,
    | 'valid.usernameRequired'
    | 'valid.usernameLength'
    | 'valid.usernameChars'
    | 'valid.nameRequired'
    | 'valid.nameLong'
    | 'valid.passwordRequired'
    | 'valid.passwordShort'
    | 'valid.passwordLong'
    | 'valid.mismatch'
  >
>;

/** Checked before sending, so the user hears at once; the API checks again and decides. */
export function validateSignUp(values: SignUpValues): SignUpErrors {
  const errors: SignUpErrors = {};
  const username = values.username.trim().toLowerCase();
  if (!username) errors.username = 'valid.usernameRequired';
  else if (username.length < 3 || username.length > 32) errors.username = 'valid.usernameLength';
  else if (!/^[a-z0-9_.]+$/.test(username)) errors.username = 'valid.usernameChars';

  const name = values.name.trim();
  if (!name) errors.name = 'valid.nameRequired';
  else if (name.length > 100) errors.name = 'valid.nameLong';

  if (!values.password) errors.password = 'valid.passwordRequired';
  else if (values.password.length < 8) errors.password = 'valid.passwordShort';
  else if (values.password.length > 128) errors.password = 'valid.passwordLong';

  if (values.confirm !== values.password) errors.confirm = 'valid.mismatch';
  return errors;
}
