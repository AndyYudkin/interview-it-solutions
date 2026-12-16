import { ErrorCode } from './error-code.ts';
import { graphQLError } from './graphql-error.ts';

export const INTERNAL_ERROR_MESSAGE = 'Oops, something broke on our side';

export const errors = {
  accountNotFound: (id: number) =>
    graphQLError(`Account ${id} not found`, ErrorCode.ACCOUNT_NOT_FOUND),

  insufficientFunds: () =>
    graphQLError('Insufficient funds', ErrorCode.INSUFFICIENT_FUNDS),

  currencyMismatch: (from: string, to: string) =>
    graphQLError(
      `Cannot transfer from ${from} to ${to}`,
      ErrorCode.CURRENCY_MISMATCH,
    ),

  sameAccount: () =>
    graphQLError('Cannot transfer to the same account', ErrorCode.SAME_ACCOUNT),
};
