import { Injectable } from '@nestjs/common';

import type { Account, Balance, Prisma } from '../generated/prisma/client.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { AccountModel } from './models/account.model.ts';
import { TransactionModel } from './models/transaction.model.ts';

export type AccountRow = Pick<Account, 'id' | 'currency'> &
  Pick<Balance, 'balance'> & { available: Prisma.Decimal };

@Injectable()
export class AccountService {
  constructor(private readonly prisma: PrismaService) {}

  async findByUser(userId: number): Promise<AccountModel[]> {
    const rows = await this.prisma.$queryRaw<AccountRow[]>`
      SELECT
        a.id,
        a.currency,
        b.balance,
        b.balance - b.held AS available
      FROM accounts a
      LEFT JOIN balances b ON b.account_id = a.id
      WHERE a.user_id = ${userId}
      ORDER BY a.id
    `;

    return rows.map((row) => ({
      ...row,
      balance: row.balance.toNumber(),
      available: row.available.toNumber(),
    }));
  }

  async getTransactions(
    accountIds: readonly number[],
  ): Promise<TransactionModel[][]> {
    const ids = [...accountIds];
    const transactions = await this.prisma.transaction.findMany({
      where: {
        OR: [{ accountFromId: { in: ids } }, { accountToId: { in: ids } }],
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return ids.map((id) =>
      transactions
        .filter((t) => t.accountFromId === id || t.accountToId === id)
        .map((t) => ({ amount: t.amount.toNumber(), createdAt: t.createdAt })),
    );
  }
}
