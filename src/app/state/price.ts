/** Lesson 76: the total of a list of prices, rounded to cents (9.99 + 19.99 is 29.979999999999997 in JavaScript). */
export function totalPrice(prices: number[]): number {
  const sum = prices.reduce((total, price) => total + price, 0);
  return Math.round(sum * 100) / 100;
}
