import { validateSignUp } from './validate';

const valid = { username: 'emma.wilson', name: 'Emma Wilson', password: 'Sunflower2026', confirm: 'Sunflower2026' };

describe('validateSignUp', () => {
  it('accepts a valid form, the username in any letter case', () => {
    expect(validateSignUp(valid)).toEqual({});
    expect(validateSignUp({ ...valid, username: 'Emma.Wilson' })).toEqual({});
  });

  it.each([
    [{ username: '' }, { username: 'valid.usernameRequired' }],
    [{ username: 'ab' }, { username: 'valid.usernameLength' }],
    [{ username: 'x'.repeat(33) }, { username: 'valid.usernameLength' }],
    [{ username: 'emma wilson!' }, { username: 'valid.usernameChars' }],
    [{ name: '   ' }, { name: 'valid.nameRequired' }],
    [{ name: 'x'.repeat(101) }, { name: 'valid.nameLong' }],
    [{ password: 'short12', confirm: 'short12' }, { password: 'valid.passwordShort' }],
    [{ confirm: 'Sunflower2062' }, { confirm: 'valid.mismatch' }],
  ])('refuses %o', (change, expected) => {
    expect(validateSignUp({ ...valid, ...change })).toEqual(expected);
  });
});
