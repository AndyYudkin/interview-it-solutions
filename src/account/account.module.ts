import { Module } from '@nestjs/common';

import { AccountResolver } from './account.resolver.ts';
import { AccountService } from './account.service.ts';
import { TransactionsLoader } from './transactions.loader.ts';

@Module({
  providers: [AccountResolver, AccountService, TransactionsLoader],
  exports: [AccountService],
})
export class AccountModule {}
