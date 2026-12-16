import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module.ts';
import { validationPipe } from './common/validation.pipe.ts';
import { ConfigDto } from './config/schema.ts';

const logger = new Logger('Application');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableShutdownHooks();
  app.useGlobalPipes(validationPipe);

  const configService = app.get<ConfigService<ConfigDto, true>>(ConfigService);

  const port = configService.get('APP_PORT', { infer: true });

  app.set('env', configService.get('APP_ENV', { infer: true }));

  await app.listen(port);

  logger.log(`Application is running on port: ${port}`);
}

bootstrap().catch((error: unknown) => {
  logger.error(
    `Application failed to start: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
});
