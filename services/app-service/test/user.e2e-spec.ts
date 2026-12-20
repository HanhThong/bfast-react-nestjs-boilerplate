import { createHmac } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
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

async function signedIn(): Promise<{ username: string; token: string }> {
  const username = newUsername();
  await request(http).post('/auth/register').send({ username, password: PASSWORD, name: 'Emma Wilson' });
  const response = await request(http).post('/auth/login').send({ username, password: PASSWORD });
  return { username, token: response.body.accessToken as string };
}

/** The same access token with other claims, signed with the app's own key. */
function resigned(token: string, change: object): string {
  const [header, payload] = token.split('.') as [string, string];
  const claims = { ...(JSON.parse(Buffer.from(payload, 'base64url').toString()) as object), ...change };
  const unsigned = `${header}.${Buffer.from(JSON.stringify(claims)).toString('base64url')}`;
  const key = app.get(ConfigService).getOrThrow<string>('JWT_SECRET');
  return `${unsigned}.${createHmac('sha256', key).update(unsigned).digest('base64url')}`;
}

describe('GET /health', () => {
  it('answers while the database does', async () => {
    const response = await request(http).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: 'ok' });
  });
});

describe('GET /users/me', () => {
  it('answers the profile, and never the password hash', async () => {
    const { username, token } = await signedIn();
    const response = await request(http).get('/users/me').auth(token, { type: 'bearer' });
    expect(response.body).toEqual({ id: expect.any(String), username, name: 'Emma Wilson' });
  });

  it.each([
    ['no token', undefined],
    ['a token signed with another key', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.c2lnbmF0dXJl'],
  ])('refuses a request with %s', async (_case, token) => {
    const call = request(http).get('/users/me');
    const response = await (token ? call.auth(token, { type: 'bearer' }) : call);
    expectError(response, 401, 'UNAUTHORIZED');
  });

  it('refuses an access token that expired', async () => {
    const { token } = await signedIn();
    const me = (accessToken: string) => request(http).get('/users/me').auth(accessToken, { type: 'bearer' });
    // Signed the same way and still valid: what the API refuses next is the expiry, not the signature.
    expect((await me(resigned(token, {}))).status).toBe(200);
    const now = Math.floor(Date.now() / 1000);
    expectError(await me(resigned(token, { iat: now - 7200, exp: now - 3600 })), 401, 'UNAUTHORIZED');
  });

  it('refuses the access token of an account that was deleted', async () => {
    const { username, token } = await signedIn();
    await app.get(DataSource).query('DELETE FROM users WHERE username = $1', [username]);
    expectError(await request(http).get('/users/me').auth(token, { type: 'bearer' }), 401, 'UNAUTHORIZED');
  });
});

describe('PATCH /users/me', () => {
  it('changes the display name', async () => {
    const { token } = await signedIn();
    const response = await request(http)
      .patch('/users/me')
      .auth(token, { type: 'bearer' })
      .send({ name: '  Zoë W.  ' });
    expect(response.body.name).toBe('Zoë W.');
    const again = await request(http).get('/users/me').auth(token, { type: 'bearer' });
    expect(again.body.name).toBe('Zoë W.');
  });

  it.each([
    ['a name longer than 100 characters', { name: 'x'.repeat(101) }],
    ['an empty name', { name: '   ' }],
    ['a change of username', { name: 'Emma', username: 'someone.else' }],
  ])('refuses %s', async (_case, body) => {
    const { username, token } = await signedIn();
    const response = await request(http).patch('/users/me').auth(token, { type: 'bearer' }).send(body);
    expectError(response, 400, 'VALIDATION_FAILED');
    const me = await request(http).get('/users/me').auth(token, { type: 'bearer' });
    expect(me.body).toMatchObject({ username, name: 'Emma Wilson' });
  });
});

describe('without an access token', () => {
  it.each([
    ['patch', '/users/me', { name: 'Emma' }],
    ['put', '/users/me/password', { currentPassword: PASSWORD, newPassword: 'Sunflower2027' }],
  ] as const)('refuses %s %s', async (method, path, body) => {
    expectError(await request(http)[method](path).send(body), 401, 'UNAUTHORIZED');
  });
});
