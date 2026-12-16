import { Injectable } from '@nestjs/common';

import type { AccountRow } from '../account/account.service.ts';
import { errors } from '../common/errors.ts';
import { Prisma, TransactionStatus } from '../generated/prisma/client.ts';
import { PrismaService } from '../prisma/prisma.service.ts';
import { DepositInput } from './inputs/deposit.input.ts';
import { TransferInput } from './inputs/transfer.input.ts';
import { WithdrawInput } from './inputs/withdraw.input.ts';
import { WalletResultModel } from './models/wallet-result.model.ts';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async deposit(input: DepositInput): Promise<WalletResultModel> {
    const amount = new Prisma.Decimal(input.amount);

    return this.prisma.$transaction(async (tx) => {
      const [updated] = await tx.balance.updateManyAndReturn({
        where: { accountId: input.accountId },
        data: { balance: { increment: amount } },
        include: { account: true },
      });

      if (!updated) {
        throw errors.accountNotFound(input.accountId);
      }

      await tx.transaction.create({
        data: {
          accountToId: input.accountId,
          amount,
          status: TransactionStatus.COMPLETED,
        },
      });

      return {
        currency: updated.account.currency,
        available: updated.balance.minus(updated.held).toNumber(),
      };
    });
  }

  async withdraw(input: WithdrawInput): Promise<WalletResultModel> {
    const { accountId } = input;
    const amount = new Prisma.Decimal(input.amount);

    return this.prisma.$transaction(async (tx) => {
      const [updated] = await tx.$queryRaw<
        Pick<AccountRow, 'currency' | 'available'>[]
      >`
        UPDATE balances b
        SET balance = b.balance - ${amount}
        FROM accounts a
        WHERE a.id = b.account_id
          AND b.account_id = ${accountId}
          AND b.balance - b.held >= ${amount}
        RETURNING a.currency, b.balance - b.held AS available
      `;

      if (!updated) {
        const exists = await tx.balance.findUnique({ where: { accountId } });

        throw exists
          ? errors.insufficientFunds()
          : errors.accountNotFound(accountId);
      }

      await tx.transaction.create({
        data: {
          accountFromId: accountId,
          amount,
          status: TransactionStatus.COMPLETED,
        },
      });

      return {
        currency: updated.currency,
        available: updated.available.toNumber(),
      };
    });
  }

  async transfer(input: TransferInput): Promise<WalletResultModel> {
    const { accountFromId, accountToId } = input;
    const amount = new Prisma.Decimal(input.amount);

    if (accountFromId === accountToId) {
      throw errors.sameAccount();
    }

    return this.prisma.$transaction(async (tx) => {
      const accounts = await tx.$queryRaw<Omit<AccountRow, 'balance'>[]>`
        SELECT a.id, a.currency, b.balance - b.held AS available
        FROM balances b
        JOIN accounts a ON a.id = b.account_id
        WHERE b.account_id IN (${accountFromId}, ${accountToId})
        ORDER BY b.account_id
        FOR UPDATE OF b
      `;
      const from = accounts.find(({ id }) => id === accountFromId);
      const to = accounts.find(({ id }) => id === accountToId);

      if (!from || !to) {
        const missingId = from ? accountToId : accountFromId;
        throw errors.accountNotFound(missingId);
      }

      if (from.currency !== to.currency) {
        throw errors.currencyMismatch(from.currency, to.currency);
      }

      if (from.available.lt(amount)) {
        throw errors.insufficientFunds();
      }

      await tx.balance.update({
        where: { accountId: accountFromId },
        data: { balance: { decrement: amount } },
      });
      await tx.balance.update({
        where: { accountId: accountToId },
        data: { balance: { increment: amount } },
      });
      await tx.transaction.create({
        data: {
          accountFromId,
          accountToId,
          amount,
          status: TransactionStatus.COMPLETED,
        },
      });

      return {
        currency: from.currency,
        available: from.available.minus(amount).toNumber(),
      };
    });
  }
}
