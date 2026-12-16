import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType('WalletResult')
export class WalletResultModel {
  @Field()
  currency!: string;

  @Field(() => Float)
  available!: number;
}
