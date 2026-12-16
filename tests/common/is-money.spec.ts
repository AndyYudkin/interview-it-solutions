import { describe, expect, it } from '@jest/globals';
import { validateSync } from 'class-validator';

import { IsMoney } from '../../src/common/is-money.decorator.ts';

const VALID = [0.01, 0.02, 2.2, 101.6, 2000, 9999999999999.99];
const INVALID = [0, -1, 0.001, 1e-7, 10000000000000, NaN, Infinity, '10', null];

class Payment {
  @IsMoney()
  amount: unknown;
}

const isValid = (amount: unknown) =>
  validateSync(Object.assign(new Payment(), { amount })).length === 0;

describe('IsMoney', () => {
  it.each(VALID)('accepts %p', (amount) => {
    expect(isValid(amount)).toBe(true);
  });

  it.each(INVALID)('rejects %p', (amount) => {
    expect(isValid(amount)).toBe(false);
  });
});
