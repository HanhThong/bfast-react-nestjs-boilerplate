import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/** Lengths are loose: a wrong value is a wrong credential, not a bad request. */
export class LogInDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  username: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1024)
  password: string;

  @IsOptional()
  @IsIn(['web', 'mobile'])
  client?: 'web' | 'mobile';
}

export interface LogInResponse {
  accessToken: string;
  refreshToken?: string;
}
