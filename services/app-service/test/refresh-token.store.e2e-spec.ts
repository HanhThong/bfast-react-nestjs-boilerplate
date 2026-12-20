import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { DataSource } from 'typeorm';
import { inject } from 'vitest';
import { databaseOptions } from '../src/database/database.options.js';
import { TypeOrmRefreshTokenStore } from '../src/features/auth/refresh-token.store.js';

/** A connection pool, so the contract suite's concurrent cases race for real. */
describe('TypeOrmRefreshTokenStore', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = await new DataSource({ ...databaseOptions(inject('database')), poolSize: 10 }).initialize();
  });
  afterAll(() => dataSource.destroy());

  const fresh = () => ({ refreshTokens: new TypeOrmRefreshTokenStore(dataSource, new AuthenticationStorage()) });

  for (const c of authenticationStoreContract(fresh, { contracts: ['refreshTokens'], concurrent: true })) {
    it(c.name, () => c.run());
  }

  it('ends every session of the user but the one kept', async () => {
    const store = fresh().refreshTokens;
    const token = (id: string, familyId: string, userId: string, sid: string) => ({
      id,
      familyId,
      userId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      familyExpiresAt: new Date(Date.now() + 60_000),
      claims: { sid },
    });
    await store.saveRefreshToken(token('t-keep', 'f-keep', 'u-sessions', 's-keep'));
    await store.saveRefreshToken(token('t-other', 'f-other', 'u-sessions', 's-other'));
    await store.saveRefreshToken(token('t-someone', 'f-someone', 'u-someone-else', 's-other'));
    await store.revokeOtherSessions('u-sessions', 's-keep');
    expect(await store.isRefreshTokenFamilyRevoked('f-keep')).toBe(false);
    expect(await store.isRefreshTokenFamilyRevoked('f-other')).toBe(true);
    expect(await store.isRefreshTokenFamilyRevoked('f-someone')).toBe(false);
  });

  it('has migrations that match the entities', async () => {
    const { upQueries } = await dataSource.driver.createSchemaBuilder().log();
    expect(upQueries.map((query) => query.query)).toEqual([]);
  });
});
