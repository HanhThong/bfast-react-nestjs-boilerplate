import { HttpStatus, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { ApiError } from '../../../common/api-error.js';
import { UserEntity } from '../../user/user.entity.js';
import type { RegisterDto, RegisterResponse } from './register.dto.js';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class RegisterHandler {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async handle(dto: RegisterDto): Promise<RegisterResponse> {
    const passwordHash = await this.passwordHasher.hash(dto.password);
    try {
      // No lookup first: two registrations of one username at once would both pass it. The unique index decides.
      const { identifiers } = await this.users.insert({ username: dto.username, name: dto.name, passwordHash });
      return { id: identifiers[0]!.id as string, username: dto.username, name: dto.name };
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new ApiError(HttpStatus.CONFLICT, 'USERNAME_TAKEN', 'This username is taken');
      }
      throw error;
    }
  }
}
