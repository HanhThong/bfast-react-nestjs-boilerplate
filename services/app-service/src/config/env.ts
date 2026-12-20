export interface Env {
  NODE_ENV: string;
  PORT: number;
  DB_HOST: string;
  DB_PORT: number;
  DB_USERNAME: string;
  DB_PASSWORD: string;
  DB_NAME: string;
  JWT_SECRET: string;
  ACCESS_TOKEN_TTL: string;
  REFRESH_TOKEN_TTL: string;
}

/** The secret docker-compose.yaml gives a development stack. Production refuses it. */
export const DEV_JWT_SECRET = 'dev-only-jwt-secret-do-not-use-in-production';

const DURATION = /^\d+(ms|s|m|h|d)$/;

export function validateEnv(raw: Record<string, unknown>): Env {
  const problems: string[] = [];
  const text = (name: string, fallback?: string): string => {
    const value = raw[name];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (fallback !== undefined) return fallback;
    problems.push(`${name} is required`);
    return '';
  };
  const port = (name: string, fallback?: number): number => {
    const value = text(name, fallback?.toString());
    const parsed = Number(value);
    if (value !== '' && !(Number.isInteger(parsed) && parsed > 0 && parsed < 65536)) {
      problems.push(`${name} must be a port number, got "${value}"`);
    }
    return parsed;
  };
  const duration = (name: string, fallback: string): string => {
    const value = text(name, fallback);
    if (!DURATION.test(value)) problems.push(`${name} must be a duration such as 15m or 30d, got "${value}"`);
    return value;
  };

  const env: Env = {
    NODE_ENV: text('NODE_ENV', 'development'),
    PORT: port('PORT', 3000),
    DB_HOST: text('DB_HOST'),
    DB_PORT: port('DB_PORT', 5432),
    DB_USERNAME: text('DB_USERNAME'),
    DB_PASSWORD: text('DB_PASSWORD'),
    DB_NAME: text('DB_NAME'),
    JWT_SECRET: text('JWT_SECRET'),
    ACCESS_TOKEN_TTL: duration('ACCESS_TOKEN_TTL', '15m'),
    REFRESH_TOKEN_TTL: duration('REFRESH_TOKEN_TTL', '30d'),
  };

  // HS256 needs at least 32 bytes of secret, in every environment: @nestjs/authentication refuses less.
  if (env.JWT_SECRET && Buffer.byteLength(env.JWT_SECRET) < 32) problems.push('JWT_SECRET must be at least 32 bytes');
  if (env.NODE_ENV === 'production' && env.JWT_SECRET === DEV_JWT_SECRET) {
    problems.push('JWT_SECRET is the development secret; set a secret of your own in production');
  }

  if (problems.length > 0) throw new Error(`Invalid environment:\n- ${problems.join('\n- ')}`);
  return env;
}
