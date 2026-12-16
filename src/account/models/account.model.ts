import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

// `transactions` is resolved separately, see AccountResolver.
@ObjectType('Account')
export class AccountModel {
  @Field(() => Int)
  id!: number;

  @Field()
  currency!: string;

  @Field(() => Float)
  balance!: number;

  @Field(() => Float)
  available!: number;
}
