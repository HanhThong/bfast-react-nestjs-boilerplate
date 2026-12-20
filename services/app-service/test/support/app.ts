import { randomBytes } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Response } from 'supertest';
import { inject } from 'vitest';
import type { ErrorCode } from '../../src/common/api-error.js';

export async function createApp(): Promise<NestExpressApplication> {
  const database = inject('database');
  Object.assign(process.env, {
    NODE_ENV: 'test',
    ...Object.fromEntries(Object.entries(database).map(([key, value]) => [key, String(value)])),
    JWT_SECRET: 'e2e-only-jwt-secret-long-enough-for-hs256',
  });
  // Imported after the environment is set: ConfigModule reads it when AppModule is defined.
  const { AppModule } = await import('../../src/app.module.js');
  const { configureApp } = await import('../../src/app.setup.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = configureApp(moduleRef.createNestApplication<NestExpressApplication>());
  await app.init();
  return app;
}

export function newUsername(prefix = 'user'): string {
  return `${prefix}.${randomBytes(5).toString('hex')}`;
}

export const PASSWORD = 'Sunflower2026';

/** Every error has this body and nothing more: clients decide on `code`. */
export function expectError(response: Response, status: number, code: ErrorCode): void {
  expect(response.status).toBe(status);
  expect(response.body).toEqual({ statusCode: status, code, message: expect.any(String) });
}
