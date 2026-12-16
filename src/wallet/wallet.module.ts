import { Module } from '@nestjs/common';

import { WalletResolver } from './wallet.resolver.ts';
import { WalletService } from './wallet.service.ts';

@Module({
  providers: [WalletResolver, WalletService],
})
export class WalletModule {}
