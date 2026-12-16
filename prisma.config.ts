import 'dotenv/config';

import { defineConfig } from 'prisma/config';

const user = encodeURIComponent(process.env.POSTGRES_USER ?? '');
const password = encodeURIComponent(process.env.POSTGRES_PASSWORD ?? '');
const host = process.env.POSTGRES_HOST;
const port = process.env.POSTGRES_PORT;
const database = process.env.POSTGRES_DB;
const schema = process.env.POSTGRES_SCHEMA;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: `postgresql://${user}:${password}@${host}:${port}/${database}?schema=${schema}`,
  },
});
