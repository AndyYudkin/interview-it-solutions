import {
  ApolloServerErrorCode,
  unwrapResolverError,
} from '@apollo/server/errors';
import { Logger } from '@nestjs/common';
import type { GraphQLFormattedError } from 'graphql';

import { INTERNAL_ERROR_MESSAGE } from './errors.ts';

const logger = new Logger('GraphQL');

export function formatError(
  formatted: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const unsafeCode = ApolloServerErrorCode.INTERNAL_SERVER_ERROR;

  if (formatted.extensions?.code !== unsafeCode) {
    return formatted;
  }

  const original = unwrapResolverError(error);
  logger.error(original instanceof Error ? original.stack : String(original));

  return {
    message: INTERNAL_ERROR_MESSAGE,
    locations: formatted.locations,
    path: formatted.path,
    extensions: { code: unsafeCode },
  };
}
