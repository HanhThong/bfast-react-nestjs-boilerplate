import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RefreshSessionDto {
  // Only the mobile app sends it: the web sends the cookie.
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(512)
  refreshToken?: string;
}

export interface RefreshSessionResponse {
  accessToken: string;
  refreshToken?: string;
}
