import { Field, Float, InputType, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

import { IsMoney } from '../../common/is-money.decorator.ts';

@InputType()
export class TransferInput {
  @Field(() => Int)
  @IsInt()
  accountFromId!: number;

  @Field(() => Int)
  @IsInt()
  accountToId!: number;

  @Field(() => Float)
  @IsMoney()
  amount!: number;
}
