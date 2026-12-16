import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';

import { PrismaService } from '../../src/prisma/prisma.service.ts';
import { WalletService } from '../../src/wallet/wallet.service.ts';

const USER_ID = 1_000_000;
const ACCOUNT_ID = 2_000_000;
const USER_NAME = 'withdraw-test';
const CURRENCY = 'USD';
const REQUESTS = 20;
const AFFORDABLE = 5;
const AMOUNT = 100;
const HELD = 50;
const BALANCE = HELD + AMOUNT * AFFORDABLE;
const ERROR_CODE = 'INSUFFICIENT_FUNDS';

describe('WalletService.withdraw', () => {
  let module: TestingModule;
  let prisma: PrismaService;
  let wallet: WalletService;

  const cleanUp = async () => {
    await prisma.transaction.deleteMany({
      where: { accountFromId: ACCOUNT_ID },
    });
    await prisma.balance.deleteMany({ where: { accountId: ACCOUNT_ID } });
    await prisma.account.deleteMany({ where: { id: ACCOUNT_ID } });
    await prisma.user.deleteMany({ where: { id: USER_ID } });
  };

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot()],
      providers: [PrismaService, WalletService],
    }).compile();
    await module.init();

    prisma = module.get(PrismaService);
    wallet = module.get(WalletService);

    await cleanUp();
    await prisma.user.create({
      data: {
        id: USER_ID,
        name: USER_NAME,
        accounts: {
          create: {
            id: ACCOUNT_ID,
            currency: CURRENCY,
            balance: { create: { balance: BALANCE, held: HELD } },
          },
        },
      },
    });
  });

  afterAll(async () => {
    if (prisma) {
      await cleanUp();
    }
    await module?.close();
  });

  it('never spends more than available under concurrent requests', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: REQUESTS }, () =>
        wallet.withdraw({ accountId: ACCOUNT_ID, amount: AMOUNT }),
      ),
    );
    const rejected = results.filter((result) => result.status === 'rejected');

    expect(results.length - rejected.length).toBe(AFFORDABLE);
    for (const { reason } of rejected) {
      expect(reason).toMatchObject({
        extensions: { code: ERROR_CODE },
      });
    }

    const { balance, held } = await prisma.balance.findUniqueOrThrow({
      where: { accountId: ACCOUNT_ID },
    });
    expect(balance.toNumber()).toBe(HELD);
    expect(held.toNumber()).toBe(HELD);
    expect(
      await prisma.transaction.count({ where: { accountFromId: ACCOUNT_ID } }),
    ).toBe(AFFORDABLE);
  });
});
