import { Module } from '@nestjs/common';

import { AccountModule } from '../account/account.module.ts';
import { UserResolver } from './user.resolver.ts';
import { UserService } from './user.service.ts';

@Module({
  imports: [AccountModule],
  providers: [UserResolver, UserService],
})
export class UserModule {}
