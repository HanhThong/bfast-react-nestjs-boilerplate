import { DataSource } from 'typeorm';
import { databaseOptions } from './database.options.js';

/** For the TypeORM CLI (`pnpm migration:*`); production runs dist/database/data-source.js. */
export default new DataSource(
  databaseOptions({
    DB_HOST: process.env.DB_HOST ?? 'localhost',
    DB_PORT: Number(process.env.DB_PORT ?? 5432),
    DB_USERNAME: process.env.DB_USERNAME ?? 'postgres',
    DB_PASSWORD: process.env.DB_PASSWORD ?? 'postgres',
    DB_NAME: process.env.DB_NAME ?? 'bfast_react_nestjs',
  }),
);
