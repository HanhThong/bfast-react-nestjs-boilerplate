import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { UserEntity } from '../user.entity.js';
import type { GetMeResponse } from './get-me.dto.js';

@Controller('users/me')
export class GetMeController {
  @Get()
  getMe(@CurrentUser() user: UserEntity): GetMeResponse {
    return { id: user.id, username: user.username, name: user.name };
  }
}
