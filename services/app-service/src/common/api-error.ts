import { HttpException, HttpStatus } from '@nestjs/common';

/** Every code the API may answer. web-client lists the same codes in `src/app/api/errors.ts`: change both together. */
export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_REFRESH_TOKEN'
  | 'WRONG_PASSWORD'
  | 'USERNAME_TAKEN'
  | 'NOT_FOUND'
  | 'TOO_MANY_LOGIN_ATTEMPTS'
  | 'INTERNAL_ERROR';

export interface ApiErrorBody {
  statusCode: number;
  code: ErrorCode;
  message: string;
}

export class ApiError extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: ErrorCode,
    message: string,
  ) {
    super({ statusCode: status, code, message } satisfies ApiErrorBody, status);
  }
}
