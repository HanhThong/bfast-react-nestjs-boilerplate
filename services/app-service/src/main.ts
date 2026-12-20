import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';

const app = configureApp(await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true }));
await app.listen(app.get(ConfigService<Env, true>).get('PORT', { infer: true }));
