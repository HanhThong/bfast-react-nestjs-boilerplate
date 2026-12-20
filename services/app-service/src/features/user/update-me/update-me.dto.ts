import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class UpdateMeDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 100)
  name: string;
}

export interface UpdateMeResponse {
  id: string;
  username: string;
  name: string;
}
