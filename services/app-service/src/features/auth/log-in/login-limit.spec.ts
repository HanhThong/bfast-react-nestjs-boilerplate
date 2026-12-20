import { isLockedOut, LOGIN_LIMIT, windowStart } from './login-limit.js';

describe('login limit', () => {
  it('lets four failures through and locks at the fifth', () => {
    expect(isLockedOut(4)).toBe(false);
    expect(isLockedOut(5)).toBe(true);
    expect(isLockedOut(6)).toBe(true);
  });

  it('counts the last fifteen minutes', () => {
    const now = new Date('2026-12-19T10:00:00Z');
    expect(windowStart(now).toISOString()).toBe('2026-12-19T09:45:00.000Z');
    expect(LOGIN_LIMIT.windowMs).toBe(15 * 60_000);
  });
});
