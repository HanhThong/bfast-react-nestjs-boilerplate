import { makeStore } from '../../app/store';
import { fakeFetch } from '../../test/render';
import { restoreSession } from './restore-session';

afterEach(() => vi.unstubAllGlobals());

describe('restoreSession', () => {
  it('renews the session from the cookie once, however often it is called', async () => {
    const calls = fakeFetch({ status: 200, body: { accessToken: 'token-1' } });
    const store = makeStore();
    await Promise.all([restoreSession(store.dispatch), restoreSession(store.dispatch)]);
    expect(calls).toHaveLength(1);
    expect(store.getState().session).toMatchObject({ status: 'signedIn', accessToken: 'token-1' });
  });

  it('leaves a visitor without a session signed out, with no notice', async () => {
    fakeFetch({ status: 401, body: { statusCode: 401, code: 'INVALID_REFRESH_TOKEN', message: 'none' } });
    const store = makeStore();
    await restoreSession(store.dispatch);
    expect(store.getState().session).toMatchObject({ status: 'signedOut', notice: null });
  });
});
