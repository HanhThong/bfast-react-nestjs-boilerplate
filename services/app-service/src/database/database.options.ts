import type { PostgresDataSourceOptions } from 'typeorm/driver/postgres/PostgresDataSourceOptions.js';
import { LoginAttemptEntity } from '../features/auth/log-in/login-attempt.entity.js';
import { RefreshTokenEntity } from '../features/auth/refresh-token.entity.js';
import { UserEntity } from '../features/user/user.entity.js';
import { MIGRATIONS } from './migrations/index.js';

/** A new entity goes here, then into a migration. */
export const ENTITIES = [UserEntity, RefreshTokenEntity, LoginAttemptEntity];

export interface DatabaseEnv {
  DB_HOST: string;
  DB_PORT: number;
  DB_USERNAME: string;
  DB_PASSWORD: string;
  DB_NAME: string;
}

export function databaseOptions(env: DatabaseEnv): PostgresDataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: ENTITIES,
    migrations: MIGRATIONS,
    synchronize: false,
    migrationsRun: false,
    // gen_random_uuid() is built into PostgreSQL 13+: no extension to install, so no superuser needed.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
  };
}
