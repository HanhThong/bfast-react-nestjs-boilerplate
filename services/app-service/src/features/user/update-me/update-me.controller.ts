import { Body, Controller, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { UserEntity } from '../user.entity.js';
import { UpdateMeDto, type UpdateMeResponse } from './update-me.dto.js';
import { UpdateMeHandler } from './update-me.handler.js';

@Controller('users/me')
export class UpdateMeController {
  constructor(private readonly handler: UpdateMeHandler) {}

  @Patch()
  updateMe(@CurrentUser() user: UserEntity, @Body() dto: UpdateMeDto): Promise<UpdateMeResponse> {
    return this.handler.handle(user.id, dto);
  }
}
