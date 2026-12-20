import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { RegisterDto, type RegisterResponse } from './register.dto.js';
import { RegisterHandler } from './register.handler.js';

@Public()
@Controller('auth/register')
export class RegisterController {
  constructor(private readonly handler: RegisterHandler) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto): Promise<RegisterResponse> {
    return this.handler.handle(dto);
  }
}
