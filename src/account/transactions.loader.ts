import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';

import { AccountService } from './account.service.ts';
import { TransactionModel } from './models/transaction.model.ts';

@Injectable({ scope: Scope.REQUEST })
export class TransactionsLoader {
  private readonly loader = new DataLoader<number, TransactionModel[]>((ids) =>
    this.accountService.getTransactions(ids),
  );

  constructor(private readonly accountService: AccountService) {}

  load(accountId: number): Promise<TransactionModel[]> {
    return this.loader.load(accountId);
  }
}
