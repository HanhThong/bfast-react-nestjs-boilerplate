import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Public, TokenService } from '@nestjs/authentication';
import type { Request, Response } from 'express';
import { ApiError } from '../../../common/api-error.js';
import { RefreshCookie } from '../refresh-cookie.js';
import { RefreshSessionDto, type RefreshSessionResponse } from './refresh-session.dto.js';

@Public()
@Controller('auth/refresh')
export class RefreshSessionController {
  constructor(
    private readonly tokens: TokenService,
    private readonly refreshCookie: RefreshCookie,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() dto: RefreshSessionDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<RefreshSessionResponse> {
    const sent = this.refreshCookie.read(request, dto.refreshToken);
    if (!sent) throw new ApiError(HttpStatus.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN', 'No refresh token was sent');
    const { accessToken, refreshToken } = await this.tokens.refresh(sent.token);
    // The new token goes back the way the old one came.
    if (sent.channel === 'body') return { accessToken, refreshToken };
    this.refreshCookie.set(request, response, refreshToken);
    return { accessToken };
  }
}
