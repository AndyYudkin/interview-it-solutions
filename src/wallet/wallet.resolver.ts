import { Args, Mutation, Resolver } from '@nestjs/graphql';

import { DepositInput } from './inputs/deposit.input.ts';
import { TransferInput } from './inputs/transfer.input.ts';
import { WithdrawInput } from './inputs/withdraw.input.ts';
import { WalletResultModel } from './models/wallet-result.model.ts';
import { WalletService } from './wallet.service.ts';

@Resolver()
export class WalletResolver {
  constructor(private readonly walletService: WalletService) {}

  @Mutation(() => WalletResultModel)
  deposit(@Args('input') input: DepositInput): Promise<WalletResultModel> {
    return this.walletService.deposit(input);
  }

  @Mutation(() => WalletResultModel)
  withdraw(@Args('input') input: WithdrawInput): Promise<WalletResultModel> {
    return this.walletService.withdraw(input);
  }

  @Mutation(() => WalletResultModel)
  transfer(@Args('input') input: TransferInput): Promise<WalletResultModel> {
    return this.walletService.transfer(input);
  }
}
