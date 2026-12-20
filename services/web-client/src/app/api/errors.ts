import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

/** Every code app-service may answer: `ErrorCode` in its `src/common/api-error.ts`. Change both together. */
export const ERROR_CODES = [
  'VALIDATION_FAILED',
  'UNAUTHORIZED',
  'INVALID_CREDENTIALS',
  'INVALID_REFRESH_TOKEN',
  'WRONG_PASSWORD',
  'USERNAME_TAKEN',
  'NOT_FOUND',
  'TOO_MANY_LOGIN_ATTEMPTS',
  'INTERNAL_ERROR',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type ErrorKey = `errors.${ErrorCode}` | 'errors.NETWORK' | 'errors.UNKNOWN';

export function errorCode(error: FetchBaseQueryError | SerializedError | undefined): ErrorCode | undefined {
  if (!error || !('status' in error)) return undefined;
  const code = (error.data as { code?: unknown } | undefined)?.code;
  return typeof code === 'string' && (ERROR_CODES as readonly string[]).includes(code) ? (code as ErrorCode) : undefined;
}

export function errorKey(error: FetchBaseQueryError | SerializedError | undefined): ErrorKey {
  const code = errorCode(error);
  if (code) return `errors.${code}`;
  if (error && 'status' in error && (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR')) {
    return 'errors.NETWORK';
  }
  return 'errors.UNKNOWN';
}
