import { IntrinsicException } from '@nestjs/common';

import type { ErrorCode } from './error-code.ts';

// Nest logs every other exception as an error, and a refusal is not a failure.
class WalletException extends IntrinsicException {
  constructor(
    message: string,
    readonly extensions: { code: ErrorCode },
  ) {
    super(message);
  }
}

export const graphQLError = (message: string, code: ErrorCode) =>
  new WalletException(message, { code });
