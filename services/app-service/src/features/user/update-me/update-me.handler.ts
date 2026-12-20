import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiError } from '../../../common/api-error.js';
import { UserEntity } from '../user.entity.js';
import type { UpdateMeDto, UpdateMeResponse } from './update-me.dto.js';

@Injectable()
export class UpdateMeHandler {
  constructor(@InjectRepository(UserEntity) private readonly users: Repository<UserEntity>) {}

  async handle(userId: string, dto: UpdateMeDto): Promise<UpdateMeResponse> {
    // One conditional statement: an account deleted meanwhile is not written back.
    const { affected } = await this.users.update({ id: userId }, { name: dto.name });
    const user = affected ? await this.users.findOneBy({ id: userId }) : null;
    if (!user) throw new ApiError(HttpStatus.NOT_FOUND, 'NOT_FOUND', 'The account no longer exists');
    return { id: user.id, username: user.username, name: user.name };
  }
}
