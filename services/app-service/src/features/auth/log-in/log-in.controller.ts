import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Request, Response } from 'express';
import { RefreshCookie } from '../refresh-cookie.js';
import { LogInDto, type LogInResponse } from './log-in.dto.js';
import { LogInHandler } from './log-in.handler.js';

@Public()
@Controller('auth/login')
export class LogInController {
  constructor(
    private readonly handler: LogInHandler,
    private readonly refreshCookie: RefreshCookie,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async logIn(
    @Body() dto: LogInDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LogInResponse> {
    const { accessToken, refreshToken } = await this.handler.handle(dto, request.ip ?? 'unknown');
    if (dto.client === 'mobile') return { accessToken, refreshToken };
    this.refreshCookie.set(request, response, refreshToken);
    return { accessToken };
  }
}
