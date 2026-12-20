import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { AuthenticationError, RefreshTokenError } from '@nestjs/authentication';
import type { Response } from 'express';
import { ApiError, type ApiErrorBody, type ErrorCode } from './api-error.js';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception);
    if (body.statusCode >= 500) this.logger.error(exception);
    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ApiErrorBody {
    if (exception instanceof ApiError) return exception.getResponse() as ApiErrorBody;
    // A handler's AuthenticationError reaches here as Nest's UnauthorizedException, with the package's error as `cause`.
    const cause = exception instanceof HttpException ? exception.cause : exception;
    if (cause instanceof RefreshTokenError) {
      return { statusCode: 401, code: 'INVALID_REFRESH_TOKEN', message: 'The refresh token is not valid' };
    }
    if (exception instanceof AuthenticationError) {
      return { statusCode: 401, code: 'UNAUTHORIZED', message: 'Sign in to continue' };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      return { statusCode: status, code: codeFor(status), message: exception.message };
    }
    return { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' };
  }
}

function codeFor(status: number): ErrorCode {
  if (status === HttpStatus.UNAUTHORIZED) return 'UNAUTHORIZED';
  if (status === HttpStatus.NOT_FOUND) return 'NOT_FOUND';
  if (status === HttpStatus.TOO_MANY_REQUESTS) return 'TOO_MANY_LOGIN_ATTEMPTS';
  if (status >= 400 && status < 500) return 'VALIDATION_FAILED';
  return 'INTERNAL_ERROR';
}
