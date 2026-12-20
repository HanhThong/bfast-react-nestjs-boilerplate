/** Per username and address. Counted in `login_attempts`, not in memory, so it holds across restarts and instances. */
export const LOGIN_LIMIT = { maxFailures: 5, windowMs: 15 * 60_000 } as const;

export function windowStart(now: Date): Date {
  return new Date(now.getTime() - LOGIN_LIMIT.windowMs);
}

export function isLockedOut(failuresInWindow: number): boolean {
  return failuresInWindow >= LOGIN_LIMIT.maxFailures;
}
