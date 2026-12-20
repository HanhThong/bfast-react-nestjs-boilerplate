import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GetMeController } from './get-me/get-me.controller.js';
import { UpdateMeController } from './update-me/update-me.controller.js';
import { UpdateMeHandler } from './update-me/update-me.handler.js';
import { UserEntity } from './user.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [GetMeController, UpdateMeController],
  providers: [UpdateMeHandler],
})
export class UserModule {}
