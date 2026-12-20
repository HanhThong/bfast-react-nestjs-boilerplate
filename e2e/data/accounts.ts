import { randomBytes } from 'node:crypto';

export interface Account {
  username: string;
  password: string;
  name: string;
}

export function newAccount(name = 'James Carter'): Account {
  return { username: `e2e.${randomBytes(5).toString('hex')}`, password: 'Sunflower2026', name };
}
