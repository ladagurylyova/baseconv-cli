const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

export type ParseResult =
  | { ok: true; value: bigint }
  | { ok: false; error: string };

export type ConversionResult =
  | { ok: true; value: bigint; text: string }
  | { ok: false; error: string };

export type FormatOptions = {
  groupSize?: number;
  separator?: string;
  upperCase?: boolean;
  pad?: number;
};

function checkBase(base: number): string | null {
  if (!Number.isInteger(base) || base < 2 || base > 36) {
    return 'base must be an integer from 2 to 36';
  }
  return null;
}

function digitValue(char: string): number {
  return DIGITS.indexOf(char.toLowerCase());
}

export function parseInteger(input: string, base: number): ParseResult {
  const baseError = checkBase(base);
  if (baseError !== null) return { ok: false, error: baseError };
  const trimmed = input.trim();
  if (trimmed.length === 0) return { ok: false, error: 'value is empty' };

  let text = trimmed;
  let sign = 1n;
  const first = text[0];
  if (first === '-' || first === '+') {
    if (first === '-') sign = -1n;
    text = text.slice(1);
  }
  if (text.length === 0) return { ok: false, error: 'value needs at least one digit' };

  let value = 0n;
  let previousUnderscore = false;
  let digits = 0;
  for (const char of text) {
    if (char === '_') {
      if (digits === 0 || previousUnderscore) {
        return { ok: false, error: 'underscore must sit between digits' };
      }
      previousUnderscore = true;
      continue;
    }
    const digit = digitValue(char);
    if (digit < 0 || digit >= base) {
      return { ok: false, error: 'digit ' + char + ' is not valid in base ' + base };
    }
    value = value * BigInt(base) + BigInt(digit);
    digits += 1;
    previousUnderscore = false;
  }
  if (previousUnderscore) return { ok: false, error: 'value cannot end with an underscore' };
  return { ok: true, value: sign * value };
}

function groupDigits(body: string, size: number, separator: string): string {
  const parts: string[] = [];
  for (let end = body.length; end > 0; end -= size) {
    parts.unshift(body.slice(Math.max(0, end - size), end));
  }
  return parts.join(separator);
}

export function formatInteger(value: bigint, base: number, options: FormatOptions = {}): string {
  const baseError = checkBase(base);
  if (baseError !== null) throw new RangeError(baseError);
  const groupSize = options.groupSize ?? 0;
  if (!Number.isInteger(groupSize) || groupSize < 0) {
    throw new RangeError('group size must be a non-negative integer');
  }
  const pad = options.pad ?? 0;
  if (!Number.isInteger(pad) || pad < 0) {
    throw new RangeError('pad must be a non-negative integer');
  }
  const negative = value < 0n;
  let remaining = negative ? -value : value;
  const chunks: string[] = [];
  const bigBase = BigInt(base);
  while (remaining > 0n) {
    const digit = Number(remaining % bigBase);
    chunks.push(DIGITS[digit]);
    remaining /= bigBase;
  }
  let body = chunks.length === 0 ? '0' : chunks.reverse().join('');
  if (options.upperCase === true) body = body.toUpperCase();
  if (body.length < pad) body = body.padStart(pad, '0');
  if (groupSize > 0) body = groupDigits(body, groupSize, options.separator ?? ' ');
  return negative ? '-' + body : body;
}

export function convertInteger(
  input: string,
  fromBase: number,
  toBase: number,
  options: FormatOptions = {},
): ConversionResult {
  const parsed = parseInteger(input, fromBase);
  if (!parsed.ok) return parsed;
  const text = formatInteger(parsed.value, toBase, options);
  return { ok: true, value: parsed.value, text };
}
