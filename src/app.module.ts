import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';

import { formatError } from './common/format-error.ts';
import { ConfigDto, schema as configSchema } from './config/schema.ts';
import { HealthModule } from './health/health.module.ts';
import { PrismaModule } from './prisma/prisma.module.ts';
import { UserModule } from './user/user.module.ts';
import { WalletModule } from './wallet/wallet.module.ts';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: configSchema,
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<ConfigDto, true>) => {
        const appEnv = config.get('APP_ENV', { infer: true });

        return {
          nodeEnv: appEnv,
          autoSchemaFile: true,
          graphiql: false,
          formatError,
          plugins:
            appEnv === 'production'
              ? []
              : [ApolloServerPluginLandingPageLocalDefault()],
        };
      },
    }),
    PrismaModule,
    HealthModule,
    UserModule,
    WalletModule,
  ],
})
export class AppModule {}
