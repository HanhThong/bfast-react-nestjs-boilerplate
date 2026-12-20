import { PasswordHasher } from '@nestjs/authentication';
import { Argon2idPasswordHasher } from './password-hasher.js';

describe('Argon2idPasswordHasher', () => {
  const hasher: PasswordHasher = new Argon2idPasswordHasher();

  it('hashes with Argon2id and the parameters every backend shares', async () => {
    expect(await hasher.hash('Sunflower2026')).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  });

  it('accepts the right password and refuses a wrong one', async () => {
    const stored = await hasher.hash('Sunflower2026');
    expect(await hasher.verify('Sunflower2026', stored)).toBe(true);
    expect(await hasher.verify('Sunflower2027', stored)).toBe(false);
  });

  it('refuses any password when there is no stored hash, or one that is not Argon2id', async () => {
    expect(await hasher.verify('dummy password that matches nothing', undefined)).toBe(false);
    expect(
      await hasher.verify('Sunflower2026', '$scrypt$ln=17,r=8,p=1$c2FsdHNhbHRzYWx0c2FsdA$aGFzaGhhc2hoYXNoaGFzaA'),
    ).toBe(false);
  });

  it('asks for a new hash only when the parameters differ', async () => {
    expect(hasher.needsRehash(await hasher.hash('Sunflower2026'))).toBe(false);
    expect(hasher.needsRehash('$argon2id$v=19$m=65536,t=3,p=4$c2FsdA$aGFzaA')).toBe(true);
  });
});
