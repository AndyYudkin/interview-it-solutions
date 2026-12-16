import { Parent, ResolveField, Resolver } from '@nestjs/graphql';

import { AccountModel } from './models/account.model.ts';
import { TransactionModel } from './models/transaction.model.ts';
import { TransactionsLoader } from './transactions.loader.ts';

@Resolver(() => AccountModel)
export class AccountResolver {
  constructor(private readonly transactionsLoader: TransactionsLoader) {}

  @ResolveField(() => [TransactionModel])
  transactions(@Parent() account: AccountModel): Promise<TransactionModel[]> {
    return this.transactionsLoader.load(account.id);
  }
}
