import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';

import type { ConfigDto } from '../config/schema.ts';
import { PrismaClient } from '../generated/prisma/client.ts';

const logger = new Logger('PrismaService');

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService<ConfigDto, true>) {
    super({
      adapter: new PrismaPg(
        {
          connectionString: PrismaService.getConnectionString(configService),
          max: configService.get('APP_POSTGRES_POOL_SIZE', { infer: true }),
          connectionTimeoutMillis: configService.get('APP_POSTGRES_TIMEOUT', {
            infer: true,
          }),
          options: `-c search_path=${configService.get('POSTGRES_SCHEMA', { infer: true })}`,
        },
        { schema: configService.get('POSTGRES_SCHEMA', { infer: true }) },
      ),
    });
  }

  async onModuleInit() {
    await this.$queryRaw`SELECT 1`;
    logger.log('Application successfully connected to database.');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    logger.log('Application successfully disconnected from database.');
  }

  static getConnectionString(
    configService: ConfigService<ConfigDto, true>,
  ): string {
    const user = configService.get('POSTGRES_USER', { infer: true });
    const password = configService.get('POSTGRES_PASSWORD', { infer: true });
    const host = configService.get('POSTGRES_HOST', { infer: true });
    const port = configService.get('POSTGRES_PORT', { infer: true });
    const database = configService.get('POSTGRES_DB', { infer: true });

    return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
  }
}
