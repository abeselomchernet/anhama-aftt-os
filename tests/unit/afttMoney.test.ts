import { describe, expect, it } from 'vitest';
import {
  addMoney,
  assertMoneyValid,
  assertSameCurrency,
  convertUsdToEtb,
  formatCentsAsDecimalString,
  formatMoney,
  makeEtb,
  makeUsd,
  MAX_MONETARY_CENTS,
  multiplyMoneyBps,
  multiplyMoneyInteger,
  multiplyMoneyRatioHalfUp,
  parseDecimalToMoney,
  subtractMoney,
  sumMoney,
} from '../../src/domain/money';

describe('AFTT-OS bounded safe-integer Money & Currency helpers', () => {
  it('enforces Number.isSafeInteger and non-negative bounds by default', () => {
    const valid = makeEtb(1_250_000);
    expect(valid.amountCents).toBe(1_250_000);
    expect(valid.currency).toBe('ETB');
    expect(JSON.parse(JSON.stringify(valid))).toEqual({ amountCents: 1_250_000, currency: 'ETB' });

    expect(() => makeEtb(12.34)).toThrow(RangeError);
    expect(() => makeEtb(Number.NaN)).toThrow(RangeError);
    expect(() => makeEtb(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => makeEtb(MAX_MONETARY_CENTS + 1)).toThrow(RangeError);
    expect(() => makeEtb(-1)).toThrow(RangeError);
    expect(makeEtb(-500, { allowNegative: true }).amountCents).toBe(-500);
  });

  it('distinguishes ETB and USD strictly and blocks implicit cross-currency mixing', () => {
    const etb = makeEtb(12_650_000);
    const usd = makeUsd(100_000);

    expect(() => assertMoneyValid(usd, 'ETB')).toThrow(TypeError);
    expect(() => assertSameCurrency(etb, usd)).toThrow(TypeError);
    expect(() => addMoney(etb, usd as unknown as typeof etb)).toThrow(TypeError);
    expect(() => subtractMoney(etb, usd as unknown as typeof etb)).toThrow(TypeError);
    expect(() => sumMoney([etb, usd as unknown as typeof etb], 'ETB')).toThrow(TypeError);
    expect(() => convertUsdToEtb(etb as unknown as typeof usd, '126.5000')).toThrow(TypeError);
  });

  it('prevents overflow across BigInt internal arithmetic and rejects unsafe products/sums', () => {
    const nearMax = makeEtb(MAX_MONETARY_CENTS - 10);
    const twenty = makeEtb(20);
    expect(() => addMoney(nearMax, twenty)).toThrow(RangeError);
    expect(() => sumMoney([nearMax, twenty], 'ETB')).toThrow(RangeError);
    expect(() => multiplyMoneyInteger(makeEtb(5_000_000_000_000_000), 2)).toThrow(RangeError);
    expect(() => convertUsdToEtb(makeUsd(90_000_000_000_000), '126.5000')).toThrow(RangeError);
  });

  it('parses decimal strings without float multiplication and enforces 2-decimal minor bounds', () => {
    // 19.99 * 100 in binary IEEE 754 can drift without exact decimal parsing
    const exact = parseDecimalToMoney('19.99', 'USD');
    expect(exact.amountCents).toBe(1999);
    expect(parseDecimalToMoney('180.46', 'ETB').amountCents).toBe(18046);
    expect(parseDecimalToMoney('1,250,000.5', 'ETB').amountCents).toBe(125_000_050);

    expect(() => parseDecimalToMoney('10.125', 'ETB')).toThrow(RangeError);
    expect(() => parseDecimalToMoney('abc', 'ETB')).toThrow(RangeError);
    expect(() => parseDecimalToMoney('-1.00', 'USD')).toThrow(RangeError);
    expect(parseDecimalToMoney('-1.00', 'USD', { allowNegative: true }).amountCents).toBe(-100);
  });

  it('performs deterministic ROUND_HALF_UP for FX conversion, BPS, and ratios', () => {
    const usdFob = makeUsd(29_500_000); // USD 295,000.00
    const converted = convertUsdToEtb(usdFob, '126.5000');
    expect(converted.currency).toBe('ETB');
    expect(converted.amountCents).toBe(3_731_750_000); // ETB 37,317,500.00

    // Exact .5 tie: 1 USD cent * 126.5000 = 126.5 cents -> rounds away from zero to 127 cents
    expect(convertUsdToEtb(makeUsd(1), '126.5').amountCents).toBe(127);

    // 1000 cents * 455 bps (4.55%) = 45.5 cents -> ROUND_HALF_UP => 46 cents
    expect(multiplyMoneyBps(makeEtb(1000), 455).amountCents).toBe(46);

    // 5 cents * (1 / 2) = 2.5 cents -> 3 cents
    expect(multiplyMoneyRatioHalfUp(makeEtb(5), 1, 2).amountCents).toBe(3);

    expect(formatCentsAsDecimalString(18046)).toBe('180.46');
    expect(formatMoney(makeEtb(18046))).toBe('ETB 180.46');
  });
});
