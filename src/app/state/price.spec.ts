import { totalPrice } from './price';

describe('totalPrice (Lesson 76)', () => {
  it('is zero for an empty cart', () => {
    expect(totalPrice([])).toBe(0);
  });

  it('adds up prices with cents', () => {
    expect(totalPrice([9.99, 19.99])).toBe(29.98);   // plain reduce gives 29.979999999999997
  });
});
