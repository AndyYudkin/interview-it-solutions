import { BadRequestException, ValidationPipe } from '@nestjs/common';

export const validationPipe = new ValidationPipe({
  exceptionFactory: (errors) =>
    new BadRequestException(
      errors
        .flatMap(({ constraints }) => Object.values(constraints ?? {}))
        .join('; '),
    ),
});
