import { signedIn } from '../../features/auth/session-slice';
import { fakeFetch } from '../../test/render';
import { makeStore } from '../store';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

const me = { id: '6baa0c21-3874-4764-9066-1068a384acab', username: 'emma.wilson', name: 'Emma Wilson' };
const expired = { status: 401, body: { statusCode: 401, code: 'UNAUTHORIZED', message: 'expired' } };

describe('baseQueryWithRenewal', () => {
  it('renews an expired access token once and calls again', async () => {
    const calls = fakeFetch(expired, { status: 200, body: { accessToken: 'token-2' } }, { status: 200, body: me });
    const store = makeStore();
    store.dispatch(signedIn('token-1'));
    const result = await store.dispatch(api.endpoints.getMe.initiate());
    expect(result.data).toEqual(me);
    expect(calls.map((call) => call.url.replace(/^.*\/api/, ''))).toEqual(['/users/me', '/auth/refresh', '/users/me']);
    expect(calls[2]!.authorization).toBe('Bearer token-2');
    expect(store.getState().session.accessToken).toBe('token-2');
  });

  it('shares one renewal between requests that expire together', async () => {
    const calls = fakeFetch(
      expired,
      expired,
      { status: 200, body: { accessToken: 'token-2' } },
      { status: 200, body: me },
      { status: 200, body: me },
    );
    const store = makeStore();
    store.dispatch(signedIn('token-1'));
    await Promise.all([
      store.dispatch(api.endpoints.getMe.initiate(undefined, { forceRefetch: true })),
      store.dispatch(api.endpoints.updateMe.initiate({ name: 'Emma' })),
    ]);
    expect(calls.filter((call) => call.url.endsWith('/auth/refresh'))).toHaveLength(1);
  });

  it('signs out when the session cannot be renewed', async () => {
    fakeFetch(expired, { status: 401, body: { statusCode: 401, code: 'INVALID_REFRESH_TOKEN', message: 'reused' } });
    const store = makeStore();
    store.dispatch(signedIn('token-1'));
    await store.dispatch(api.endpoints.getMe.initiate());
    expect(store.getState().session).toMatchObject({ status: 'signedOut', notice: 'sessionEnded' });
  });
});
