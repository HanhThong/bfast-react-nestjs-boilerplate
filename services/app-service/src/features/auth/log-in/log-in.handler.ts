import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { PasswordHasher, TokenService, type TokenPair } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, MoreThan, Repository } from 'typeorm';
import { ApiError } from '../../../common/api-error.js';
import { UserEntity } from '../../user/user.entity.js';
import type { LogInDto } from './log-in.dto.js';
import { LoginAttemptEntity } from './login-attempt.entity.js';
import { isLockedOut, windowStart } from './login-limit.js';

@Injectable()
export class LogInHandler {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(LoginAttemptEntity) private readonly attempts: Repository<LoginAttemptEntity>,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async handle(dto: LogInDto, ip: string): Promise<TokenPair> {
    const now = new Date();
    const since = windowStart(now);
    const failures = await this.attempts.countBy({ username: dto.username, ip, attemptedAt: MoreThan(since) });
    if (isLockedOut(failures)) {
      throw new ApiError(HttpStatus.TOO_MANY_REQUESTS, 'TOO_MANY_LOGIN_ATTEMPTS', 'Too many failed attempts');
    }

    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.username = :username', { username: dto.username })
      .getOne();
    // Checked whether or not the user exists (no user: a dummy hash), so both failures take as long and answer the same.
    const valid = await this.passwordHasher.verify(dto.password, user?.passwordHash);
    if (!valid || !user) {
      await this.attempts.insert({ username: dto.username, ip, attemptedAt: now });
      // Failures older than the window no longer count: drop them as new ones come, so the table stays small.
      await this.attempts.delete({ attemptedAt: LessThan(since) });
      throw new ApiError(HttpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS', 'Wrong username or password');
    }

    await this.attempts.delete({ username: dto.username, ip });
    // `sid` names the session, so changing the password can keep this one.
    return this.tokens.issue(user.id, { claims: { sid: randomUUID() }, method: 'password' });
  }
}
