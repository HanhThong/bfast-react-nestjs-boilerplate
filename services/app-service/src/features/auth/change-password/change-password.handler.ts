import { HttpStatus, Injectable } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiError } from '../../../common/api-error.js';
import { UserEntity } from '../../user/user.entity.js';
import { TypeOrmRefreshTokenStore } from '../refresh-token.store.js';
import type { ChangePasswordDto } from './change-password.dto.js';

@Injectable()
export class ChangePasswordHandler {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly refreshTokens: TypeOrmRefreshTokenStore,
  ) {}

  async handle(userId: string, sid: string | undefined, dto: ChangePasswordDto): Promise<void> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :userId', { userId })
      .getOne();
    if (!(await this.passwordHasher.verify(dto.currentPassword, user?.passwordHash))) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'WRONG_PASSWORD', 'The current password is wrong');
    }
    await this.users.update({ id: userId }, { passwordHash: await this.passwordHasher.hash(dto.newPassword) });
    // The package can end one session (by its refresh token) or all of them; keeping the current one needs the store.
    if (sid) await this.refreshTokens.revokeOtherSessions(userId, sid);
    else await this.tokens.revokeAll(userId);
  }
}
