import { fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { signedOut, tokenRefreshed, type SessionState } from '../../features/auth/session-slice';
import { API_BASE_URL } from '../config';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  // The refresh-token cookie goes with every call to /auth/*.
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as { session: SessionState }).session.accessToken;
    if (token) headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});

/** Calls that sign in or renew: a 401 from them is an answer, not an expired access token. */
const SESSION_CALLS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

let renewal: Promise<string | null> | null = null;

/**
 * Requests that get a 401 at the same time share one renewal: a refresh token works once, and a second use would look
 * like a stolen token and end the session.
 */
export const baseQueryWithRenewal: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;
  if (result.error?.status !== 401 || SESSION_CALLS.includes(url)) return result;

  renewal ??= renewSession(api, extraOptions).finally(() => {
    renewal = null;
  });
  const token = await renewal;
  if (!token) {
    api.dispatch(signedOut('sessionEnded'));
    return result;
  }
  return rawBaseQuery(args, api, extraOptions);
};

async function renewSession(
  api: Parameters<typeof rawBaseQuery>[1],
  extraOptions: Parameters<typeof rawBaseQuery>[2],
): Promise<string | null> {
  const renewed = await rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions);
  const token = (renewed.data as { accessToken?: string } | undefined)?.accessToken;
  if (!token) return null;
  api.dispatch(tokenRefreshed(token));
  return token;
}
