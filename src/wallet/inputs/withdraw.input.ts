import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

import { IsMoney } from '../../common/is-money.decorator.ts';

@InputType()
export class WithdrawInput {
  @Field(() => Int)
  @IsInt()
  accountId!: number;

  @Field(() => Float)
  @IsMoney()
  amount!: number;
}
