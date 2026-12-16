import { ValidateBy } from 'class-validator';

const MAX_AMOUNT = 9999999999999.99;

export const IsMoney = () =>
  ValidateBy({
    name: 'isMoney',
    validator: {
      validate: (value: unknown) =>
        typeof value === 'number' &&
        value > 0 &&
        value <= MAX_AMOUNT &&
        Number(value.toFixed(2)) === value,
      defaultMessage: () =>
        `$property must be positive, at most ${MAX_AMOUNT}, with no more than two decimal places`,
    },
  });
