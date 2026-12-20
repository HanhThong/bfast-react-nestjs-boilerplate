import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Public, TokenService } from '@nestjs/authentication';
import type { Request, Response } from 'express';
import { ApiError } from '../../../common/api-error.js';
import { RefreshCookie } from '../refresh-cookie.js';
import { LogOutDto } from './log-out.dto.js';

@Public()
@Controller('auth/logout')
export class LogOutController {
  constructor(
    private readonly tokens: TokenService,
    private readonly refreshCookie: RefreshCookie,
  ) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async logOut(
    @Body() dto: LogOutDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    // Cleared even when the token is refused, so a browser stops sending a dead one.
    this.refreshCookie.clear(request, response);
    const sent = this.refreshCookie.read(request, dto.refreshToken);
    // `revoke()` answers `false` for a token it does not know; the API answers that with a 401.
    if (!sent || !(await this.tokens.revoke(sent.token))) {
      throw new ApiError(HttpStatus.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN', 'The refresh token is not valid');
    }
  }
}
