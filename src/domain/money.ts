/**
 * AFTT-OS Track 1 Monetary & Currency Precision Module
 *
 * Track 1 Prototype Rule:
 * - Bounded safe-integer minor units (cents = major * 100).
 * - Every monetary integer MUST satisfy Number.isSafeInteger() and explicit bounds.
 * - ETB and USD are strictly distinguished via branded types + runtime currency checks.
 * - Zero floating-point arithmetic for authoritative monetary totals or FX scaling.
 * - BigInt is used strictly internally for overflow-safe intermediate math and is never
 *   serialized directly to JSON.
 */

export type CurrencyCode = 'ETB' | 'USD';

declare const __currencyBrand: unique symbol;
declare const __centsBrand: unique symbol;

export type Cents<C extends CurrencyCode = CurrencyCode> = number & {
  readonly [__centsBrand]: true;
  readonly [__currencyBrand]: C;
};

export type EtbCents = Cents<'ETB'>;
export type UsdCents = Cents<'USD'>;

export interface Money<C extends CurrencyCode = CurrencyCode> {
  readonly amountCents: Cents<C>;
  readonly currency: C;
}

export type EtbMoney = Money<'ETB'>;
export type UsdMoney = Money<'USD'>;

export const MAX_MONETARY_CENTS = Number.MAX_SAFE_INTEGER; // 9,007,199,254,740,991 cents (~90 trillion major units)
export const MIN_MONETARY_CENTS = Number.MIN_SAFE_INTEGER;

const DECIMAL_STRING_RE = /^([+-])?(\d+)(?:\.(\d+))?$/;
const POSITIVE_FIXED_POINT_RE = /^(\d+)(?:\.(\d+))?$/;

export function assertValidCurrency(currency: unknown): asserts currency is CurrencyCode {
  if (currency !== 'ETB' && currency !== 'USD') {
    throw new TypeError(`Unsupported currency code "${String(currency)}". Expected "ETB" or "USD".`);
  }
}

export function assertSafeCents(value: number, label = 'amountCents'): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || !Number.isSafeInteger(value)) {
    throw new RangeError(
      `Invalid monetary integer for ${label}: expected bounded safe integer cents, got ${String(value)}.`
    );
  }
  return value;
}

export function assertNonNegativeSafeCents(value: number, label = 'amountCents'): number {
  const checked = assertSafeCents(value, label);
  if (checked < 0) {
    throw new RangeError(`Invalid negative monetary amount for ${label}: ${checked}.`);
  }
  return checked;
}

export function asCurrencyCents<C extends CurrencyCode>(
  cents: number,
  currency: C,
  options?: { allowNegative?: boolean; label?: string }
): Cents<C> {
  assertValidCurrency(currency);
  const label = options?.label ?? `${currency}_cents`;
  const validated = options?.allowNegative
    ? assertSafeCents(cents, label)
    : assertNonNegativeSafeCents(cents, label);
  return validated as Cents<C>;
}

export function etbCents(cents: number, options?: { allowNegative?: boolean; label?: string }): EtbCents {
  return asCurrencyCents(cents, 'ETB', options);
}

export function usdCents(cents: number, options?: { allowNegative?: boolean; label?: string }): UsdCents {
  return asCurrencyCents(cents, 'USD', options);
}

export function makeMoney<C extends CurrencyCode>(
  cents: number,
  currency: C,
  options?: { allowNegative?: boolean; label?: string }
): Money<C> {
  return {
    amountCents: asCurrencyCents(cents, currency, options),
    currency,
  };
}

export function makeEtb(cents: number, options?: { allowNegative?: boolean; label?: string }): EtbMoney {
  return makeMoney(cents, 'ETB', options);
}

export function makeUsd(cents: number, options?: { allowNegative?: boolean; label?: string }): UsdMoney {
  return makeMoney(cents, 'USD', options);
}

export function assertMoneyValid<C extends CurrencyCode>(
  value: unknown,
  expectedCurrency?: C,
  options?: { allowNegative?: boolean; label?: string }
): asserts value is Money<C> {
  if (!value || typeof value !== 'object') {
    throw new TypeError('Invalid Money object.');
  }
  const candidate = value as { amountCents?: unknown; currency?: unknown };
  assertValidCurrency(candidate.currency);
  if (expectedCurrency && candidate.currency !== expectedCurrency) {
    throw new TypeError(
      `Currency mismatch: expected ${expectedCurrency}, received ${candidate.currency}.`
    );
  }
  if (typeof candidate.amountCents !== 'number') {
    throw new TypeError('Money.amountCents must be a number.');
  }
  if (options?.allowNegative) {
    assertSafeCents(candidate.amountCents, options.label ?? candidate.currency);
  } else {
    assertNonNegativeSafeCents(candidate.amountCents, options?.label ?? candidate.currency);
  }
}

export function assertSameCurrency<C extends CurrencyCode>(
  a: Money<C>,
  b: Money<CurrencyCode>
): asserts b is Money<C> {
  assertMoneyValid(a, undefined, { allowNegative: true });
  assertMoneyValid(b, undefined, { allowNegative: true });
  if (a.currency !== b.currency) {
    throw new TypeError(
      `Cannot combine amounts across currencies (${a.currency} vs ${b.currency}); perform explicit FX conversion first.`
    );
  }
}

function bigIntToSafeCents(acc: bigint, label: string): number {
  if (acc > BigInt(MAX_MONETARY_CENTS) || acc < BigInt(MIN_MONETARY_CENTS)) {
    throw new RangeError(`Monetary overflow in ${label}: ${acc.toString()} exceeds safe integer cents bounds.`);
  }
  return Number(acc);
}

/**
 * Exact BigInt division with deterministic ROUND_HALF_UP (away from zero on exact .5 ties).
 */
export function divideBigIntRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= 0n) {
    throw new RangeError('Denominator must be strictly positive.');
  }
  const negative = numerator < 0n;
  const absNum = negative ? -numerator : numerator;
  const quotient = absNum / denominator;
  const remainder = absNum % denominator;
  const rounded = remainder * 2n >= denominator ? quotient + 1n : quotient;
  return negative ? -rounded : rounded;
}

export function addMoney<C extends CurrencyCode>(
  a: Money<C>,
  b: Money<C>,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertSameCurrency(a, b);
  const sum = bigIntToSafeCents(BigInt(a.amountCents) + BigInt(b.amountCents), `addMoney(${a.currency})`);
  return makeMoney(sum, a.currency, { allowNegative: options?.allowNegative ?? true });
}

export function subtractMoney<C extends CurrencyCode>(
  a: Money<C>,
  b: Money<C>,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertSameCurrency(a, b);
  const diff = bigIntToSafeCents(BigInt(a.amountCents) - BigInt(b.amountCents), `subtractMoney(${a.currency})`);
  return makeMoney(diff, a.currency, { allowNegative: options?.allowNegative ?? false });
}

export function sumMoney<C extends CurrencyCode>(
  items: readonly Money<C>[],
  currency: C,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertValidCurrency(currency);
  let acc = 0n;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    assertMoneyValid(item, currency, {
      allowNegative: options?.allowNegative ?? true,
      label: `sumMoney[${i}]`,
    });
    acc += BigInt(item.amountCents);
    // Check intermediate overflow too in case alternating huge terms exist
    bigIntToSafeCents(acc, `sumMoney[${i}]`);
  }
  const total = bigIntToSafeCents(acc, `sumMoney(${currency})`);
  return makeMoney(total, currency, { allowNegative: options?.allowNegative ?? true });
}

export function multiplyMoneyInteger<C extends CurrencyCode>(
  money: Money<C>,
  multiplier: number,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertMoneyValid(money, undefined, { allowNegative: options?.allowNegative ?? true });
  if (!Number.isSafeInteger(multiplier)) {
    throw new RangeError(`Multiplier must be a safe integer, got ${String(multiplier)}.`);
  }
  const product = bigIntToSafeCents(
    BigInt(money.amountCents) * BigInt(multiplier),
    `multiplyMoneyInteger(${money.currency})`
  );
  return makeMoney(product, money.currency, { allowNegative: options?.allowNegative ?? true });
}

export function multiplyMoneyBps<C extends CurrencyCode>(
  money: Money<C>,
  basisPoints: number,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertMoneyValid(money, undefined, { allowNegative: options?.allowNegative ?? true });
  if (!Number.isSafeInteger(basisPoints) || basisPoints < 0) {
    throw new RangeError(`Basis points must be a non-negative safe integer, got ${String(basisPoints)}.`);
  }
  const scaled = divideBigIntRoundHalfUp(BigInt(money.amountCents) * BigInt(basisPoints), 10_000n);
  const result = bigIntToSafeCents(scaled, `multiplyMoneyBps(${money.currency})`);
  return makeMoney(result, money.currency, { allowNegative: options?.allowNegative ?? true });
}

export function multiplyMoneyRatioHalfUp<C extends CurrencyCode>(
  money: Money<C>,
  numerator: number,
  denominator: number,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertMoneyValid(money, undefined, { allowNegative: options?.allowNegative ?? true });
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator <= 0) {
    throw new RangeError('Ratio numerator and positive denominator must be safe integers.');
  }
  const scaled = divideBigIntRoundHalfUp(BigInt(money.amountCents) * BigInt(numerator), BigInt(denominator));
  const result = bigIntToSafeCents(scaled, `multiplyMoneyRatioHalfUp(${money.currency})`);
  return makeMoney(result, money.currency, { allowNegative: options?.allowNegative ?? true });
}

/**
 * Parses a fixed-point major-unit string (up to 2 decimal places) directly into integer cents
 * without floating-point multiplication (birr * 100).
 */
export function parseDecimalToMoney<C extends CurrencyCode>(
  rawDecimal: string,
  currency: C,
  options?: { allowNegative?: boolean }
): Money<C> {
  assertValidCurrency(currency);
  const trimmed = String(rawDecimal ?? '').trim().replace(/,/g, '');
  const match = DECIMAL_STRING_RE.exec(trimmed);
  if (!match) {
    throw new RangeError(`Invalid fixed-point monetary string "${rawDecimal}".`);
  }
  const sign = match[1] === '-' ? -1n : 1n;
  const wholePart = BigInt(match[2]);
  const fracRaw = match[3] ?? '';
  if (fracRaw.length > 2) {
    throw new RangeError(
      `Monetary string "${rawDecimal}" exceeds 2 decimal places for ${currency} minor units.`
    );
  }
  const fracCents = BigInt(fracRaw.padEnd(2, '0'));
  const combined = sign * (wholePart * 100n + fracCents);
  const cents = bigIntToSafeCents(combined, `parseDecimalToMoney(${currency})`);
  return makeMoney(cents, currency, { allowNegative: options?.allowNegative ?? false });
}

/**
 * Explicit USD -> ETB conversion using a fixed-point FX rate string (e.g., "126.5000")
 * and deterministic ROUND_HALF_UP integer arithmetic.
 */
export function convertUsdToEtb(usd: UsdMoney, fxRateEtbPerUsd: string): EtbMoney {
  assertMoneyValid(usd, 'USD', { allowNegative: false, label: 'convertUsdToEtb.usd' });
  const trimmed = String(fxRateEtbPerUsd ?? '').trim();
  const match = POSITIVE_FIXED_POINT_RE.exec(trimmed);
  if (!match) {
    throw new RangeError(`Invalid fixed-point FX rate "${fxRateEtbPerUsd}".`);
  }
  const whole = match[1];
  const frac = match[2] ?? '';
  if (frac.length > 6) {
    throw new RangeError(`FX rate "${fxRateEtbPerUsd}" exceeds 6 decimal places precision limit.`);
  }
  const scale = 10n ** BigInt(frac.length);
  const scaledRate = BigInt(`${whole}${frac}`);
  if (scaledRate <= 0n) {
    throw new RangeError(`FX rate must be strictly positive, got "${fxRateEtbPerUsd}".`);
  }
  const etbScaled = divideBigIntRoundHalfUp(BigInt(usd.amountCents) * scaledRate, scale);
  const etbInt = bigIntToSafeCents(etbScaled, 'convertUsdToEtb');
  return makeEtb(etbInt, { allowNegative: false, label: 'convertUsdToEtb.result' });
}

export function formatCentsAsDecimalString(cents: number): string {
  const checked = assertSafeCents(cents, 'formatCentsAsDecimalString');
  const negative = checked < 0;
  const abs = Math.abs(checked);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}

export function formatMoney(money: Money, options?: { showCurrency?: boolean }): string {
  assertMoneyValid(money, undefined, { allowNegative: true });
  const checked = money.amountCents;
  const negative = checked < 0;
  const abs = Math.abs(checked);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  const frac = String(abs % 100).padStart(2, '0');
  const numPart = `${negative ? '-' : ''}${whole}.${frac}`;
  return options?.showCurrency === false ? numPart : `${money.currency} ${numPart}`;
}
