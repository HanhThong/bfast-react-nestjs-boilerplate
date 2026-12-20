import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import type { Env } from '../../config/env.js';

const REFRESH_COOKIE = 'refresh_token';

export interface SentRefreshToken {
  token: string;
  channel: 'body' | 'cookie';
}

@Injectable()
export class RefreshCookie {
  private readonly maxAgeMs: number;

  constructor(config: ConfigService<Env, true>) {
    this.maxAgeMs = durationMs(config.get('REFRESH_TOKEN_TTL', { infer: true }));
  }

  read(request: Request, bodyToken: string | undefined): SentRefreshToken | undefined {
    if (bodyToken) return { token: bodyToken, channel: 'body' };
    const cookie: unknown = request.cookies?.[REFRESH_COOKIE];
    return typeof cookie === 'string' && cookie ? { token: cookie, channel: 'cookie' } : undefined;
  }

  set(request: Request, response: Response, token: string): void {
    response.cookie(REFRESH_COOKIE, token, { ...attributes(request), maxAge: this.maxAgeMs });
  }

  clear(request: Request, response: Response): void {
    response.clearCookie(REFRESH_COOKIE, attributes(request));
  }
}

function attributes(request: Request) {
  return {
    httpOnly: true,
    sameSite: 'strict',
    // `secure` follows the scheme the browser used: nginx passes it in X-Forwarded-Proto, and Express trusts it.
    secure: request.secure,
    path: '/',
  } as const;
}

function durationMs(duration: string): number {
  const match = /^(\d+)(ms|s|m|h|d)$/.exec(duration);
  if (!match) throw new Error(`Not a duration: ${duration}`);
  const unit = { ms: 1, s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] as 'ms' | 's' | 'm' | 'h' | 'd'];
  return Number(match[1]) * unit;
}
