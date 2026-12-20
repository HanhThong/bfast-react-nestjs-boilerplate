import { Module } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../user/user.entity.js';
import { ChangePasswordController } from './change-password/change-password.controller.js';
import { ChangePasswordHandler } from './change-password/change-password.handler.js';
import { JwtAuth } from './jwt-auth.provider.js';
import { LogInController } from './log-in/log-in.controller.js';
import { LogInHandler } from './log-in/log-in.handler.js';
import { LoginAttemptEntity } from './log-in/login-attempt.entity.js';
import { LogOutController } from './log-out/log-out.controller.js';
import { Argon2idPasswordHasher } from './password-hasher.js';
import { RefreshCookie } from './refresh-cookie.js';
import { RefreshSessionController } from './refresh-session/refresh-session.controller.js';
import { RefreshTokenEntity } from './refresh-token.entity.js';
import { TypeOrmRefreshTokenStore } from './refresh-token.store.js';
import { RegisterController } from './register/register.controller.js';
import { RegisterHandler } from './register/register.handler.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, RefreshTokenEntity, LoginAttemptEntity])],
  controllers: [
    RegisterController,
    LogInController,
    RefreshSessionController,
    LogOutController,
    ChangePasswordController,
  ],
  providers: [
    JwtAuth,
    TypeOrmRefreshTokenStore,
    // Shadows the package's scrypt hasher in this module: every slice here that injects `PasswordHasher` gets Argon2id.
    { provide: PasswordHasher, useClass: Argon2idPasswordHasher },
    RefreshCookie,
    RegisterHandler,
    LogInHandler,
    ChangePasswordHandler,
  ],
})
export class AuthModule {}
