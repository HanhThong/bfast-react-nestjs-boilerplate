import { api } from '../../app/api/api';
import type { AppDispatch } from '../../app/store';
import { signedIn, signedOut } from './session-slice';

const restoring = new WeakSet<AppDispatch>();

export async function restoreSession(dispatch: AppDispatch): Promise<void> {
  // Once per store: a refresh token works once, so a second renewal (React runs effects twice in development, and
  // any caller may retry) would look like a stolen token and end the session.
  if (restoring.has(dispatch)) return;
  restoring.add(dispatch);
  const result = await dispatch(api.endpoints.refreshSession.initiate());
  if ('data' in result && result.data) dispatch(signedIn(result.data.accessToken));
  else dispatch(signedOut(null));
}
