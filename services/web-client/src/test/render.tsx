import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { makeStore, type AppStore } from '../app/store';

export function renderApp(ui: ReactElement, { path = '/', store = makeStore() }: { path?: string; store?: AppStore } = {}) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
      </Provider>,
    ),
  };
}

export function fakeFetch(...answers: Array<{ status: number; body?: unknown }>) {
  const calls: Array<{ url: string; method: string; authorization: string | null }> = [];
  const fetch = vi.fn(async (input: Request) => {
    calls.push({ url: input.url, method: input.method, authorization: input.headers.get('authorization') });
    const answer = answers.shift() ?? { status: 500 };
    return new Response(answer.body === undefined ? null : JSON.stringify(answer.body), {
      status: answer.status,
      headers: { 'content-type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetch);
  return calls;
}
