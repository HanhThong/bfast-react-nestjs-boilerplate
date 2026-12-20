import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { hash, verify } from '@node-rs/argon2';

// OWASP's Argon2id minimum, the same in every backend. `algorithm: 2` is Argon2id: the package's `const enum` cannot
// be read under isolatedModules.
const ARGON2ID = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

const ARGON2ID_PREFIX = '$argon2id$v=19$m=19456,t=2,p=1$';

/** Argon2id without Unicode normalization, like the Spring and Django backends, so they can share a database. */
@Injectable()
export class Argon2idPasswordHasher extends PasswordHasher {
  // `#dummy`, not `dummy`: the base class has a private `dummy` of its own, for its scrypt hashes.
  #dummy?: Promise<string>;

  override hash(password: string): Promise<string> {
    return hash(password, ARGON2ID);
  }

  /** An unknown username checks a dummy hash, so it takes as long as a wrong password. */
  override async verify(password: string, encoded: string | null | undefined): Promise<boolean> {
    const stored = encoded?.startsWith('$argon2id$') ? encoded : undefined;
    const matches = await verify(stored ?? (await this.dummyHash()), password);
    return stored !== undefined && matches;
  }

  override needsRehash(encoded: string): boolean {
    return !encoded.startsWith(ARGON2ID_PREFIX);
  }

  private dummyHash(): Promise<string> {
    // A failure is not kept: the next unknown username tries again.
    this.#dummy ??= this.hash('dummy password that matches nothing').catch((error: unknown) => {
      this.#dummy = undefined;
      throw error;
    });
    return this.#dummy;
  }
}
