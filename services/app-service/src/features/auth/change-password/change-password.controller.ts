import { Body, Controller, HttpCode, HttpStatus, Put } from '@nestjs/common';
import { CurrentSession, CurrentUser, type JwtClaims } from '@nestjs/authentication';
import type { UserEntity } from '../../user/user.entity.js';
import { ChangePasswordDto } from './change-password.dto.js';
import { ChangePasswordHandler } from './change-password.handler.js';

@Controller('users/me/password')
export class ChangePasswordController {
  constructor(private readonly handler: ChangePasswordHandler) {}

  @Put()
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(
    @CurrentUser() user: UserEntity,
    @CurrentSession() claims: JwtClaims,
    @Body() dto: ChangePasswordDto,
  ): Promise<void> {
    return this.handler.handle(user.id, typeof claims?.sid === 'string' ? claims.sid : undefined, dto);
  }
}
