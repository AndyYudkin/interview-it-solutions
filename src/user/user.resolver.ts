import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';

import { AccountService } from '../account/account.service.ts';
import { AccountModel } from '../account/models/account.model.ts';
import { MonthlyStatsModel } from './models/monthly-stats.model.ts';
import { UserModel } from './models/user.model.ts';
import { UserService } from './user.service.ts';

@Resolver(() => UserModel)
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly accountService: AccountService,
  ) {}

  @Query(() => UserModel, { nullable: true })
  user(@Args('name') name: string): Promise<UserModel | null> {
    return this.userService.findByName(name);
  }

  @ResolveField(() => [AccountModel])
  accounts(@Parent() user: UserModel): Promise<AccountModel[]> {
    return this.accountService.findByUser(user.id);
  }

  @ResolveField(() => [MonthlyStatsModel])
  monthlyStats(@Parent() user: UserModel): Promise<MonthlyStatsModel[]> {
    return this.userService.getMonthlyStats(user.id);
  }
}
