import { Field, Float, GraphQLISODateTime, ObjectType } from '@nestjs/graphql';

@ObjectType('Transaction')
export class TransactionModel {
  @Field(() => Float)
  amount!: number;

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;
}
