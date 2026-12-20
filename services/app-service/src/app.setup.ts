import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';

/** Shared with the e2e tests. Global pipes and filters are AppModule providers, so a testing module gets them too. */
export function configureApp(app: NestExpressApplication): NestExpressApplication {
  app.useLogger(app.get(Logger));
  // nginx is the only way in: trust the address and scheme it forwards (Docker's private networks), and nothing else.
  app.set('trust proxy', 'loopback, linklocal, uniquelocal');
  app.use(helmet());
  app.use(cookieParser());
  app.enableShutdownHooks();
  return app;
}
