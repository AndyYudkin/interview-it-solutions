import { z } from 'zod';

export const schema = z.object({
  APP_ENV: z.enum(['development', 'production', 'test']),
  APP_PORT: z.coerce.number(),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
  POSTGRES_HOST: z.string(),
  POSTGRES_PORT: z.coerce.number(),
  POSTGRES_DB: z.string(),
  POSTGRES_SCHEMA: z.string(),
  APP_POSTGRES_TIMEOUT: z.coerce.number(),
  APP_POSTGRES_POOL_SIZE: z.coerce.number().int().positive(),
});

export type ConfigDto = z.infer<typeof schema>;
