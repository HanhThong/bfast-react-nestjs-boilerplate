import { Transform } from 'class-transformer';
import { IsString, Length, Matches } from 'class-validator';

const lowerTrimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;
const trimmed = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class RegisterDto {
  @Transform(lowerTrimmed)
  @IsString()
  @Length(3, 32)
  @Matches(/^[a-z0-9_.]+$/, { message: 'username may hold only a-z, 0-9, _ and .' })
  username: string;

  @IsString()
  @Length(8, 128)
  password: string;

  @Transform(trimmed)
  @IsString()
  @Length(1, 100)
  name: string;
}

export interface RegisterResponse {
  id: string;
  username: string;
  name: string;
}
