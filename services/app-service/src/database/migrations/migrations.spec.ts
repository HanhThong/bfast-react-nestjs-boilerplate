import { readdirSync } from 'node:fs';
import { MIGRATIONS } from './index.js';

describe('migrations/index.ts', () => {
  it('lists every migration file, in the order of their timestamps', () => {
    const files = readdirSync(import.meta.dirname)
      .filter((file) => /^\d+-.+\.ts$/.test(file))
      .sort();
    const listed = MIGRATIONS.map((migration) => {
      const [, name, timestamp] = /^(.+?)(\d+)$/.exec(migration.name) ?? [];
      return `${timestamp}-${name}.ts`;
    });
    expect(listed).toEqual(files);
  });
});
