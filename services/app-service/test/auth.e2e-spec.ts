import { randomBytes } from 'node:crypto';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { createApp, expectError, newUsername, PASSWORD } from './support/app.js';

let app: NestExpressApplication;
let http: App;

beforeAll(async () => {
  app = await createApp();
  http = app.getHttpServer() as App;
});
afterAll(() => app.close());

const register = async (username: string, password = PASSWORD, name = 'Emma Wilson') =>
  await request(http).post('/auth/register').send({ username, password, name });

const logIn = async (username: string, password = PASSWORD, client?: 'mobile') =>
  await request(http).post('/auth/login').send({ username, password, client });

const refreshCookie = (response: request.Response) =>
  ([] as string[]).concat(response.headers['set-cookie'] ?? []).find((c) => c.startsWith('refresh_token='));

const cookieValue = (setCookie: string) => setCookie.split(';')[0]!;

/** A username of exactly this length. */
const randomName = (length: number) => randomBytes(length).toString('hex').slice(0, length);

describe('POST /auth/register', () => {
  it('creates the account with the username in lower case', async () => {
    const username = newUsername('Emma');
    const response = await register(username);
    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: expect.any(String), username: username.toLowerCase(), name: 'Emma Wilson' });
  });

  it('stores the password as Argon2id with the parameters every backend shares', async () => {
    const username = newUsername();
    await register(username);
    const rows: { password_hash: string }[] = await app
      .get(DataSource)
      .query('SELECT password_hash FROM users WHERE username = $1', [username]);
    expect(rows[0]?.password_hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  });

  it('refuses a username that is taken, whatever its letter case', async () => {
    const username = newUsername();
    await register(username);
    const response = await register(username.toUpperCase());
    expectError(response, 409, 'USERNAME_TAKEN');
  });

  it('gives a username to only one of several registrations sent at once', async () => {
    const username = newUsername();
    const responses = await Promise.all(Array.from({ length: 5 }, () => register(username)));
    expect(responses.filter((response) => response.status === 201)).toHaveLength(1);
    for (const refused of responses.filter((response) => response.status !== 201)) {
      expectError(refused, 409, 'USERNAME_TAKEN');
    }
  });

  it.each([
    ['shortest', 3, 8, 1],
    ['longest', 32, 128, 100],
  ])('accepts the %s username, password and display name', async (_case, username, password, name) => {
    const response = await register(randomName(username), 'p'.repeat(password), 'n'.repeat(name));
    expect(response.status).toBe(201);
  });

  it.each([
    ['a username that is too short', { username: 'ab' }],
    ['a username longer than 32', { username: 'a'.repeat(33) }],
    ['a username with other characters', { username: 'emma wilson!' }],
    ['a password shorter than 8', { password: 'short12' }],
    ['a password longer than 128', { password: 'p'.repeat(129) }],
    ['a missing password', { password: undefined }],
    ['an empty display name', { name: '   ' }],
    ['a display name longer than 100', { name: 'n'.repeat(101) }],
    ['a field the API does not know', { admin: true }],
  ])('refuses %s', async (_case, change) => {
    const body = { username: newUsername(), password: PASSWORD, name: 'Emma', ...change };
    const response = await request(http).post('/auth/register').send(body);
    expectError(response, 400, 'VALIDATION_FAILED');
  });
});

describe('POST /auth/login', () => {
  it('gives the web an access token and the refresh token in an HttpOnly cookie', async () => {
    const username = newUsername();
    await register(username);
    const response = await logIn(username);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accessToken: expect.any(String) });
    expect(refreshCookie(response)).toMatch(/HttpOnly/);
    expect(refreshCookie(response)).toMatch(/SameSite=Strict/);
  });

  it('keeps the cookie 30 days, and marks it Secure when the browser came over HTTPS', async () => {
    const username = newUsername();
    await register(username);
    const overHttp = refreshCookie(await logIn(username));
    expect(overHttp).toMatch(/Max-Age=2592000;/);
    expect(overHttp).not.toMatch(/Secure/);
    // As nginx tells app-service which scheme the browser used.
    const overHttps = await request(http)
      .post('/auth/login')
      .set('X-Forwarded-Proto', 'https')
      .send({ username, password: PASSWORD });
    expect(refreshCookie(overHttps)).toMatch(/Secure/);
  });

  it('takes the username in any letter case, with spaces around it', async () => {
    const username = newUsername();
    await register(username);
    expect((await logIn(`  ${username.toUpperCase()} `)).status).toBe(200);
  });

  it.each([
    ['a missing password', { password: undefined }],
    ['a kind of client the API does not know', { client: 'desktop' }],
  ])('refuses %s', async (_case, change) => {
    const body = { username: newUsername(), password: PASSWORD, ...change };
    expectError(await request(http).post('/auth/login').send(body), 400, 'VALIDATION_FAILED');
  });

  it('gives the mobile app the refresh token in the body and no cookie', async () => {
    const username = newUsername();
    await register(username);
    const response = await logIn(username, PASSWORD, 'mobile');
    expect(response.body).toEqual({ accessToken: expect.any(String), refreshToken: expect.any(String) });
    expect(refreshCookie(response)).toBeUndefined();
  });

  it('answers a wrong password and an unknown username the same', async () => {
    const username = newUsername();
    await register(username);
    const wrongPassword = await logIn(username, 'not-the-password');
    const unknownUser = await logIn(newUsername('nobody'));
    expectError(wrongPassword, 401, 'INVALID_CREDENTIALS');
    expectError(unknownUser, 401, 'INVALID_CREDENTIALS');
    expect(wrongPassword.body).toEqual(unknownUser.body);
  });

  it('locks a username and address out after five failures, the right password included', async () => {
    const username = newUsername();
    await register(username);
    for (let i = 0; i < 5; i++) await logIn(username, 'not-the-password');
    const response = await logIn(username);
    expectError(response, 429, 'TOO_MANY_LOGIN_ATTEMPTS');
  });

  it('locks out that username at that address only', async () => {
    const [username, other] = [newUsername(), newUsername()];
    await Promise.all([register(username), register(other)]);
    // As nginx tells app-service the browser's address.
    const from = (ip: string, name: string, password = PASSWORD) =>
      request(http).post('/auth/login').set('X-Forwarded-For', ip).send({ username: name, password });
    for (let i = 0; i < 5; i++) await from('203.0.113.1', username, 'not-the-password');
    expectError(await from('203.0.113.1', username), 429, 'TOO_MANY_LOGIN_ATTEMPTS');
    expect((await from('203.0.113.2', username)).status).toBe(200);
    expect((await from('203.0.113.1', other)).status).toBe(200);
  });

  it('counts failures from zero again after a sign-in', async () => {
    const username = newUsername();
    await register(username);
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 4; i++) await logIn(username, 'not-the-password');
      expect((await logIn(username)).status).toBe(200);
    }
  });

  it('lets the user in again fifteen minutes after the failures', async () => {
    const username = newUsername();
    await register(username);
    for (let i = 0; i < 5; i++) await logIn(username, 'not-the-password');
    const age = (minutes: number) =>
      app
        .get(DataSource)
        .query(`UPDATE login_attempts SET attempted_at = now() - $1 * interval '1 minute' WHERE username = $2`, [
          minutes,
          username,
        ]);
    await age(14);
    expect((await logIn(username)).status).toBe(429);
    await age(16);
    expect((await logIn(username)).status).toBe(200);
  });
});

describe('POST /auth/refresh', () => {
  it('rotates the cookie, and a reused token ends the session', async () => {
    const username = newUsername();
    await register(username);
    const first = cookieValue(refreshCookie(await logIn(username))!);

    const refreshed = await request(http).post('/auth/refresh').set('Cookie', first);
    expect(refreshed.status).toBe(200);
    const second = cookieValue(refreshCookie(refreshed)!);
    expect(second).not.toBe(first);

    const reused = await request(http).post('/auth/refresh').set('Cookie', first);
    expectError(reused, 401, 'INVALID_REFRESH_TOKEN');
    const afterReuse = await request(http).post('/auth/refresh').set('Cookie', second);
    expect(afterReuse.status).toBe(401);
  });

  it('renews a mobile session through the body', async () => {
    const username = newUsername();
    await register(username);
    const { refreshToken } = (await logIn(username, PASSWORD, 'mobile')).body as { refreshToken: string };
    const response = await request(http).post('/auth/refresh').send({ refreshToken });
    expect(response.body).toEqual({ accessToken: expect.any(String), refreshToken: expect.any(String) });
  });

  it.each([
    ['a refresh token that expired', 'expires_at'],
    ['a session past its 90 days', 'family_expires_at'],
  ])('refuses %s', async (_case, column) => {
    const username = newUsername();
    const { id } = (await register(username)).body as { id: string };
    const { refreshToken } = (await logIn(username, PASSWORD, 'mobile')).body as { refreshToken: string };
    await app
      .get(DataSource)
      .query(`UPDATE refresh_tokens SET ${column} = now() - interval '1 second' WHERE user_id = $1`, [id]);
    expectError(await request(http).post('/auth/refresh').send({ refreshToken }), 401, 'INVALID_REFRESH_TOKEN');
  });

  it('refuses a request without a refresh token', async () => {
    const response = await request(http).post('/auth/refresh');
    expectError(response, 401, 'INVALID_REFRESH_TOKEN');
  });
});

describe('POST /auth/logout', () => {
  it('ends the session and clears the cookie', async () => {
    const username = newUsername();
    await register(username);
    const cookie = cookieValue(refreshCookie(await logIn(username))!);
    const response = await request(http).post('/auth/logout').set('Cookie', cookie);
    expect(response.status).toBe(204);
    expect(refreshCookie(response)).toMatch(/refresh_token=;/);
    expect((await request(http).post('/auth/refresh').set('Cookie', cookie)).status).toBe(401);
  });

  it('ends a mobile session through the body, and no other session of the user', async () => {
    const username = newUsername();
    await register(username);
    const signIn = async () => (await logIn(username, PASSWORD, 'mobile')).body as { refreshToken: string };
    const [here, elsewhere] = [await signIn(), await signIn()];
    const signedOut = await request(http).post('/auth/logout').send({ refreshToken: here.refreshToken });
    expect(signedOut.status).toBe(204);
    const renew = ({ refreshToken }: { refreshToken: string }) =>
      request(http).post('/auth/refresh').send({ refreshToken });
    expectError(await renew(here), 401, 'INVALID_REFRESH_TOKEN');
    expect((await renew(elsewhere)).status).toBe(200);
  });

  it('refuses a dead cookie, and clears it so the browser stops sending it', async () => {
    const response = await request(http).post('/auth/logout').set('Cookie', 'refresh_token=not-a-token');
    expectError(response, 401, 'INVALID_REFRESH_TOKEN');
    expect(refreshCookie(response)).toMatch(/refresh_token=;/);
  });

  it('refuses a token it does not know', async () => {
    const response = await request(http).post('/auth/logout').send({ refreshToken: 'not-a-token' });
    expectError(response, 401, 'INVALID_REFRESH_TOKEN');
  });
});

describe('PUT /users/me/password', () => {
  it('changes the password and signs every other session out', async () => {
    const username = newUsername();
    await register(username);
    const here = await logIn(username);
    const elsewhere = cookieValue(refreshCookie(await logIn(username))!);
    const changed = await request(http)
      .put('/users/me/password')
      .auth(here.body.accessToken as string, { type: 'bearer' })
      .send({ currentPassword: PASSWORD, newPassword: 'Sunflower2027' });
    expect(changed.status).toBe(204);
    expect((await logIn(username)).status).toBe(401);
    expect((await logIn(username, 'Sunflower2027')).status).toBe(200);
    expect((await request(http).post('/auth/refresh').set('Cookie', elsewhere)).status).toBe(401);
    const stillHere = await request(http)
      .post('/auth/refresh')
      .set('Cookie', cookieValue(refreshCookie(here)!));
    expect(stillHere.status).toBe(200);
  });

  it('refuses a new password shorter than 8, and keeps the old one', async () => {
    const username = newUsername();
    await register(username);
    const { accessToken } = (await logIn(username)).body as { accessToken: string };
    const response = await request(http)
      .put('/users/me/password')
      .auth(accessToken, { type: 'bearer' })
      .send({ currentPassword: PASSWORD, newPassword: 'short12' });
    expectError(response, 400, 'VALIDATION_FAILED');
    expect((await logIn(username)).status).toBe(200);
  });

  it('refuses a wrong current password', async () => {
    const username = newUsername();
    await register(username);
    const { accessToken } = (await logIn(username)).body as { accessToken: string };
    const response = await request(http)
      .put('/users/me/password')
      .auth(accessToken, { type: 'bearer' })
      .send({ currentPassword: 'not-the-password', newPassword: 'Sunflower2027' });
    expectError(response, 400, 'WRONG_PASSWORD');
  });
});
