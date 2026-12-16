import { Injectable } from '@nestjs/common';

import { type Prisma, TransactionStatus } from '../generated/prisma/client.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { MonthlyStatsModel } from './models/monthly-stats.model.ts';
import { UserModel } from './models/user.model.ts';

const MONTH_FORMAT = 'FMMonth YYYY';

type MonthlyStatsRow = Pick<
  MonthlyStatsModel,
  'month' | 'currency' | 'count'
> & {
  income: Prisma.Decimal;
  expense: Prisma.Decimal;
};

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  findByName(name: string): Promise<UserModel | null> {
    return this.prisma.user.findUnique({ where: { name } });
  }

  async getMonthlyStats(userId: number): Promise<MonthlyStatsModel[]> {
    const rows = await this.prisma.$queryRaw<MonthlyStatsRow[]>`
      SELECT
        to_char(m.month_start, ${MONTH_FORMAT}) AS month,
        a.currency,
        COALESCE(SUM(t.amount) FILTER (WHERE t.account_to = a.id), 0) AS income,
        COALESCE(SUM(t.amount) FILTER (WHERE t.account_from = a.id), 0) AS expense,
        COUNT(*)::int AS count
      FROM accounts a
      JOIN transactions t ON a.id IN (t.account_from, t.account_to)
      CROSS JOIN LATERAL (
        SELECT date_trunc('month', t.created_at) AS month_start
      ) m
      LEFT JOIN accounts sender ON sender.id = t.account_from
      LEFT JOIN accounts receiver ON receiver.id = t.account_to
      WHERE a.user_id = ${userId}
        AND t.status = ${TransactionStatus.COMPLETED}
        AND sender.user_id IS DISTINCT FROM receiver.user_id
      GROUP BY m.month_start, a.currency
      ORDER BY m.month_start DESC, a.currency
    `;

    return rows.map((row) => ({
      ...row,
      income: row.income.toNumber(),
      expense: row.expense.toNumber(),
    }));
  }
}
