import { DEV_JWT_SECRET, validateEnv } from './env.js';

const valid = {
  DB_HOST: 'postgres',
  DB_USERNAME: 'postgres',
  DB_PASSWORD: 'postgres',
  DB_NAME: 'bfast_react_nestjs',
  JWT_SECRET: 'a-secret-that-is-at-least-32-bytes-long',
};

describe('validateEnv', () => {
  it('fills in the defaults', () => {
    expect(validateEnv(valid)).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      DB_PORT: 5432,
      ACCESS_TOKEN_TTL: '15m',
      REFRESH_TOKEN_TTL: '30d',
    });
  });

  it('lists every problem at once', () => {
    expect(() => validateEnv({ PORT: 'eighty' })).toThrow(
      /PORT must be a port number[\s\S]*DB_HOST is required[\s\S]*JWT_SECRET is required/,
    );
  });

  it('refuses a JWT secret shorter than 32 bytes', () => {
    expect(() => validateEnv({ ...valid, JWT_SECRET: 'short' })).toThrow(/at least 32 bytes/);
  });

  it('refuses the development secret in production only', () => {
    expect(validateEnv({ ...valid, JWT_SECRET: DEV_JWT_SECRET }).JWT_SECRET).toBe(DEV_JWT_SECRET);
    expect(() => validateEnv({ ...valid, NODE_ENV: 'production', JWT_SECRET: DEV_JWT_SECRET })).toThrow(
      /development secret/,
    );
  });

  it('refuses a duration it cannot read', () => {
    expect(() => validateEnv({ ...valid, ACCESS_TOKEN_TTL: 'fifteen minutes' })).toThrow(/ACCESS_TOKEN_TTL/);
  });
});
