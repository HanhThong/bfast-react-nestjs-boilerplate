import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { fakeFetch, renderApp } from '../../../test/render';
import { SignInPage } from './SignInPage';

const page = (
  <Routes>
    <Route path="/sign-in" element={<SignInPage />} />
    <Route path="/" element={<p>Home page</p>} />
  </Routes>
);

afterEach(() => vi.unstubAllGlobals());

describe('SignInPage', () => {
  it('asks for both fields before sending anything', async () => {
    const calls = fakeFetch();
    renderApp(page, { path: '/sign-in' });
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Enter a username.')).toBeTruthy();
    expect(screen.getByText('Enter a password.')).toBeTruthy();
    expect(calls).toEqual([]);
  });

  it('shows the API error by its code, in the chosen language', async () => {
    fakeFetch({ status: 401, body: { statusCode: 401, code: 'INVALID_CREDENTIALS', message: 'any text' } });
    renderApp(page, { path: '/sign-in' });
    await userEvent.type(screen.getByLabelText('Username'), 'emma.wilson');
    await userEvent.type(screen.getByLabelText('Password'), 'not-the-password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Incorrect username or password.');
  });

  it('signs in and goes home with the access token in memory', async () => {
    const calls = fakeFetch({ status: 200, body: { accessToken: 'token-1' } });
    const { store } = renderApp(page, { path: '/sign-in' });
    await userEvent.type(screen.getByLabelText('Username'), 'emma.wilson');
    await userEvent.type(screen.getByLabelText('Password'), 'Sunflower2026');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Home page')).toBeTruthy();
    expect(store.getState().session).toMatchObject({ status: 'signedIn', accessToken: 'token-1' });
    expect(calls[0]).toMatchObject({ method: 'POST', url: expect.stringMatching(/\/api\/auth\/login$/) });
  });
});
