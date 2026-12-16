export const ErrorCode = {
  ACCOUNT_NOT_FOUND: 'ACCOUNT_NOT_FOUND',
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  CURRENCY_MISMATCH: 'CURRENCY_MISMATCH',
  SAME_ACCOUNT: 'SAME_ACCOUNT',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
