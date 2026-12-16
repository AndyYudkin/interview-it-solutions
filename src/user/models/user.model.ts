import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType('User')
export class UserModel {
  id!: number;

  @Field()
  name!: string;
}
