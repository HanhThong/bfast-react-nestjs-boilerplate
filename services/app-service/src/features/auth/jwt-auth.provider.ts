import { Injectable } from '@nestjs/common';
import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../user/user.entity.js';

/** Loads the user on every request, so a deleted account loses access at once. */
@Injectable()
export class JwtAuth extends JwtBearerProvider<UserEntity> {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'app-service' });
    registry.registerProvider(this);
  }

  protected validate({ sub }: JwtClaims): Promise<UserEntity | null> | null {
    return sub ? this.users.findOneBy({ id: sub }) : null;
  }
}
