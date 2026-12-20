import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { databaseOptions, type DatabaseEnv } from '../../src/database/database.options.js';

declare module 'vitest' {
  export interface ProvidedContext {
    database: DatabaseEnv;
  }
}

/** One PostgreSQL for the run, migrated like production; every test makes its own users, so they share it. */
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer('postgres:18.4-alpine')
    .withDatabase('app_service_test')
    .start();
  const database: DatabaseEnv = {
    DB_HOST: container.getHost(),
    DB_PORT: container.getPort(),
    DB_USERNAME: container.getUsername(),
    DB_PASSWORD: container.getPassword(),
    DB_NAME: container.getDatabase(),
  };
  const dataSource = await new DataSource(databaseOptions(database)).initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
  project.provide('database', database);
  return async () => {
    await container.stop();
  };
}
