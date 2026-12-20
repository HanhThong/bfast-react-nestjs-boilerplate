import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { createApp, expectError, newUsername, PASSWORD } from './support/app.js';

/** Errors no endpoint raises itself still have the shape every client reads. */
let app: NestExpressApplication;
let http: App;

beforeAll(async () => {
  app = await createApp();
  http = app.getHttpServer() as App;
});
afterAll(() => app.close());

describe('a request no endpoint can take', () => {
  it('answers a route that does not exist with NOT_FOUND', async () => {
    expectError(await request(http).get('/no-such-route'), 404, 'NOT_FOUND');
  });

  it('answers a body that is not JSON with VALIDATION_FAILED', async () => {
    const response = await request(http).post('/auth/login').type('json').send('{"username":');
    expectError(response, 400, 'VALIDATION_FAILED');
  });
});

describe('while the database is down', () => {
  beforeAll(() => app.get(DataSource).destroy());

  it('answers GET /health with 503', async () => {
    expectError(await request(http).get('/health'), 503, 'INTERNAL_ERROR');
  });

  it('answers a sign-in with INTERNAL_ERROR, and says nothing about the cause', async () => {
    const response = await request(http).post('/auth/login').send({ username: newUsername(), password: PASSWORD });
    expectError(response, 500, 'INTERNAL_ERROR');
    expect((response.body as { message: string }).message).toBe('Something went wrong');
  });
});
