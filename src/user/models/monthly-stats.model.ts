import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('MonthlyStats')
export class MonthlyStatsModel {
  @Field()
  month!: string;

  @Field()
  currency!: string;

  @Field(() => Float)
  income!: number;

  @Field(() => Float)
  expense!: number;

  @Field(() => Int)
  count!: number;
}
